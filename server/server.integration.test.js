const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const sqlite3 = require('sqlite3');

const serverEntry = path.join(__dirname, 'index.js');

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function findAvailablePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close((error) => (error ? reject(error) : resolve(port)));
    });
  });
}

function launchServer(databasePath, port) {
  const child = spawn(process.execPath, [serverEntry], {
    env: { ...process.env, DB_PATH: databasePath, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.output = '';
  child.stdout.setEncoding('utf8').on('data', (data) => { child.output += data; });
  child.stderr.setEncoding('utf8').on('data', (data) => { child.output += data; });
  return child;
}

async function waitForServer(child, url) {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`Server exited before becoming ready:\n${child.output}`);
    }
    try {
      const response = await fetch(`${url}/api/health`);
      if (response.ok) return;
    } catch {
      await delay(50);
    }
  }
  throw new Error(`Server did not become ready:\n${child.output}`);
}

async function stopServer(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error(`Server did not stop gracefully:\n${child.output}`));
    }, 5000);
    child.once('exit', () => {
      clearTimeout(timeout);
      resolve();
    });
    child.kill('SIGTERM');
  });
}

function runDatabase(databasePath, sql) {
  return new Promise((resolve, reject) => {
    const database = new sqlite3.Database(databasePath, (openError) => {
      if (openError) {
        reject(openError);
        return;
      }
      database.run(sql, (runError) => {
        database.close((closeError) => {
          if (runError || closeError) reject(runError || closeError);
          else resolve();
        });
      });
    });
  });
}

test('items persist after restarting the server process', { timeout: 20000 }, async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'capstone-persistence-'));
  const databasePath = path.join(directory, 'items.db');
  const port = await findAvailablePort();
  const url = `http://127.0.0.1:${port}`;
  let child;

  try {
    child = launchServer(databasePath, port);
    await waitForServer(child, url);

    const createResponse = await fetch(`${url}/api/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'survives restart' }),
    });
    assert.equal(createResponse.status, 201);
    const created = await createResponse.json();

    await stopServer(child);
    child = launchServer(databasePath, port);
    await waitForServer(child, url);

    const listResponse = await fetch(`${url}/api/items`);
    assert.equal(listResponse.status, 200);
    const items = await listResponse.json();
    assert.ok(items.some((item) => item.id === created.id && item.name === created.name));
  } finally {
    if (child) await stopServer(child);
    await fs.rm(directory, { recursive: true, force: true });
  }
});

test('database query failures return a safe error response', { timeout: 15000 }, async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'capstone-db-error-'));
  const databasePath = path.join(directory, 'items.db');
  const port = await findAvailablePort();
  const url = `http://127.0.0.1:${port}`;
  let child;

  try {
    child = launchServer(databasePath, port);
    await waitForServer(child, url);
    await runDatabase(databasePath, 'DROP TABLE items');

    const response = await fetch(`${url}/api/items`);
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: 'Internal server error' });
  } finally {
    if (child) await stopServer(child);
    await fs.rm(directory, { recursive: true, force: true });
  }
});

test('database initialization failure exits with an explicit error', { timeout: 10000 }, async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'capstone-db-startup-'));
  const port = await findAvailablePort();
  const child = launchServer(path.join(directory, 'missing', 'items.db'), port);

  try {
    const { code } = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        child.kill('SIGKILL');
        reject(new Error(`Server did not exit after initialization failure:\n${child.output}`));
      }, 7000);
      child.once('exit', (exitCode) => {
        clearTimeout(timeout);
        resolve({ code: exitCode });
      });
    });
    assert.equal(code, 1, child.output);
    assert.match(child.output, /Could not (open|initialize) the database/);
  } finally {
    if (child.exitCode === null && child.signalCode === null) await stopServer(child);
    await fs.rm(directory, { recursive: true, force: true });
  }
});
