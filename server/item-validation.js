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

module.exports = { validateItemName };
