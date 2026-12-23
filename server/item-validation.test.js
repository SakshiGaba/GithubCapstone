const assert = require('node:assert/strict');
const { test } = require('node:test');
const { validateItemName } = require('./item-validation');

test('validateItemName trims valid text and accepts the 200-character limit', () => {
  assert.deepEqual(validateItemName({ name: '  item  ' }), { name: 'item' });
  assert.deepEqual(validateItemName({ name: 'x'.repeat(200) }), { name: 'x'.repeat(200) });
});

test('validateItemName rejects absent, non-string, and blank names', () => {
  for (const body of [undefined, null, {}, [], { name: 7 }, { name: ' \t ' }]) {
    const result = validateItemName(body);
    assert.equal(typeof result.error, 'string', `expected an error for ${JSON.stringify(body)}`);
  }
});

test('validateItemName rejects names longer than 200 characters', () => {
  assert.deepEqual(validateItemName({ name: 'x'.repeat(201) }), {
    error: 'Name must be 200 characters or fewer',
  });
});
