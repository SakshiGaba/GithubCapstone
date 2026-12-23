const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(cors({
  origin: (origin, callback) => {
    callback(null, origin === 'http://localhost:3000');
  },
}));
app.use(express.json());

const db = new sqlite3.Database(path.join(__dirname, 'db', 'app.db'));

function startServer() {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
}

function failStartup(message, error) {
  console.error(message, error);
  db.close((closeError) => {
    if (closeError) {
      console.error('Could not close the database after startup failed.', closeError);
    }
    process.exitCode = 1;
  });
}

function sendDatabaseError(res, error) {
  console.error('Database operation failed.', error);
  return res.status(500).json({ error: 'Internal server error' });
}

function validateItemName(body) {
  if (
    !body
    || typeof body !== 'object'
    || Array.isArray(body)
    || !Object.prototype.hasOwnProperty.call(body, 'name')
  ) {
    return { error: 'Name is required' };
  }
  if (typeof body.name !== 'string') {
    return { error: 'Name must be a string' };
  }

  const name = body.name.trim();
  if (!name) {
    return { error: 'Name is required' };
  }
  if (name.length > 200) {
    return { error: 'Name must be 200 characters or fewer' };
  }

  return { name };
}

db.run(
  `CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  )`,
  (error) => {
    if (error) {
      failStartup('Could not initialize the database.', error);
      return;
    }
    startServer();
  }
);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/items', (req, res) => {
  db.all('SELECT * FROM items ORDER BY id DESC', [], (err, rows) => {
    if (err) return sendDatabaseError(res, err);
    res.json(rows);
  });
});

app.post('/api/items', (req, res) => {
  const result = validateItemName(req.body);
  if (result.error) {
    return res.status(400).json({ error: result.error });
  }

  db.run('INSERT INTO items (name) VALUES (?)', [result.name], function (error) {
    if (error) return sendDatabaseError(res, error);
    res.status(201).json({ id: this.lastID, name: result.name });
  });
});

app.delete('/api/items/:id', (req, res) => {
  db.run('DELETE FROM items WHERE id = ?', [req.params.id], function (error) {
    if (error) return sendDatabaseError(res, error);
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json({ deleted: this.changes });
  });
});
