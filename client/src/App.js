import { useCallback, useEffect, useRef, useState } from 'react';

async function getErrorMessage(response, fallback) {
  if (response.status >= 500) {
    return fallback;
  }

  const body = await response.json();
  return typeof body.error === 'string' ? body.error : fallback;
}

function App() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const itemsRequestVersion = useRef(0);

  const loadItems = useCallback(async () => {
    const requestVersion = ++itemsRequestVersion.current;
    try {
      const response = await fetch('/api/items');
      if (!response.ok) {
        throw new Error('The item list could not be loaded.');
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('The item list response was invalid.');
      }

      if (requestVersion !== itemsRequestVersion.current) return;
      setItems(data);
      setError('');
    } catch {
      if (requestVersion === itemsRequestVersion.current) {
        setError('Something went wrong loading items. Please try again.');
      }
    } finally {
      if (requestVersion === itemsRequestVersion.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const addItem = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    try {
      const response = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });

      if (!response.ok) {
        setError(await getErrorMessage(response, 'Could not add item. Please try again.'));
        return;
      }

      setName('');
      await loadItems();
    } catch {
      setError('Something went wrong. Please try again.');
    }
  };

  const deleteItem = async (id) => {
    try {
      const response = await fetch(`/api/items/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        setError(await getErrorMessage(response, 'Could not delete item. Please try again.'));
        return;
      }

      itemsRequestVersion.current += 1;
      setItems((currentItems) => currentItems.filter((item) => item.id !== id));
      setError('');
    } catch {
      setError('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="container">
      <h1>Items</h1>
      {error && <p className="error-message" role="alert">{error}</p>}
      <form onSubmit={addItem} className="add-form">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New item name"
          maxLength={200}
        />
        <button type="submit">Add</button>
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <p>No items yet. Add one above.</p>
      ) : (
        <ul className="item-list">
          {items.map((item) => (
            <li key={item.id}>
              <span>{item.name}</span>
              <button onClick={() => deleteItem(item.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
