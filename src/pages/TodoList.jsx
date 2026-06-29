import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getTodos, createTodo, updateTodo, deleteTodo } from '../api';

const PRIORITIES = ['low', 'medium', 'high'];

const EMPTY_FORM = { title: '', description: '', priority: 'medium', dueDate: '', tags: '' };

export default function TodoList() {
  const [todos, setTodos] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [filters, setFilters] = useState({ search: '', completed: '', priority: '' });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.completed !== '') params.completed = filters.completed;
      if (filters.priority) params.priority = filters.priority;
      const { data } = await getTodos(params);
      setTodos(data);
    } catch {
      setError('Failed to load todos. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTodos(); }, [fetchTodos]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const payload = {
      ...form,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      dueDate: form.dueDate || null,
    };
    try {
      editId ? await updateTodo(editId, payload) : await createTodo(payload);
      setForm(EMPTY_FORM);
      setEditId(null);
      setShowForm(false);
      fetchTodos();
    } catch {
      setError('Failed to save todo.');
    }
  };

  const toggleComplete = async (todo) => {
    await updateTodo(todo._id, { completed: !todo.completed });
    fetchTodos();
  };

  const startEdit = (todo) => {
    setEditId(todo._id);
    setForm({
      title: todo.title,
      description: todo.description,
      priority: todo.priority,
      dueDate: todo.dueDate ? todo.dueDate.slice(0, 10) : '',
      tags: todo.tags.join(', '),
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this todo?')) return;
    await deleteTodo(id);
    fetchTodos();
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  const completed = todos.filter(t => t.completed).length;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.heading}>📝 My Todos</h1>
          <span style={styles.stats}>{completed}/{todos.length} completed</span>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {/* Filters */}
        <div style={styles.filters}>
          <input
            style={styles.input}
            placeholder="🔍 Search..."
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          />
          <select style={styles.select} value={filters.completed} onChange={e => setFilters(f => ({ ...f, completed: e.target.value }))}>
            <option value="">All Status</option>
            <option value="false">Active</option>
            <option value="true">Completed</option>
          </select>
          <select style={styles.select} value={filters.priority} onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
            <option value="">All Priorities</option>
            {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button style={styles.btnPrimary} onClick={() => { cancelForm(); setShowForm(true); }}>+ Add Todo</button>
        </div>

        {/* Form */}
        {showForm && (
          <form style={styles.form} onSubmit={handleSubmit}>
            <h2 style={styles.formTitle}>{editId ? 'Edit Todo' : 'New Todo'}</h2>
            <input
              style={styles.input}
              placeholder="Title *"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              required
            />
            <textarea
              style={{ ...styles.input, resize: 'vertical', minHeight: 70 }}
              placeholder="Description"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
            <div style={styles.row}>
              <select style={styles.select} value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <input
                type="date"
                style={styles.select}
                value={form.dueDate}
                onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
              />
            </div>
            <input
              style={styles.input}
              placeholder="Tags (comma separated e.g. work, urgent)"
              value={form.tags}
              onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
            />
            <div style={styles.row}>
              <button type="submit" style={styles.btnPrimary}>{editId ? 'Update' : 'Create'}</button>
              <button type="button" style={styles.btnSecondary} onClick={cancelForm}>Cancel</button>
            </div>
          </form>
        )}

        {/* List */}
        {loading ? (
          <p style={styles.center}>Loading...</p>
        ) : todos.length === 0 ? (
          <p style={styles.center}>No todos found. Click "+ Add Todo" to get started!</p>
        ) : (
          <ul style={styles.list}>
            {todos.map(todo => (
              <li key={todo._id} style={{ ...styles.item, borderLeftColor: PRIORITY_COLORS[todo.priority], opacity: todo.completed ? 0.6 : 1 }}>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleComplete(todo)}
                  style={{ width: 18, height: 18, cursor: 'pointer', flexShrink: 0 }}
                />
                <div style={styles.itemContent}>
                  <Link
                    to={`/todo?id=${todo._id}`}
                    style={{ ...styles.itemTitle, textDecoration: todo.completed ? 'line-through' : 'none' }}
                  >
                    {todo.title}
                  </Link>
                  {todo.description && (
                    <span style={styles.itemDesc}>{todo.description.slice(0, 80)}{todo.description.length > 80 ? '...' : ''}</span>
                  )}
                  <div style={styles.meta}>
                    {todo.dueDate && (
                      <span style={{ ...styles.due, color: isOverdue(todo) ? '#ef4444' : '#6b7280' }}>
                        📅 {new Date(todo.dueDate).toLocaleDateString()}
                        {isOverdue(todo) ? ' ⚠️ Overdue' : ''}
                      </span>
                    )}
                    {todo.tags.map(tag => (
                      <span key={tag} style={styles.tag}>{tag}</span>
                    ))}
                  </div>
                </div>
                <span style={{ ...styles.badge, ...BADGE_STYLES[todo.priority] }}>{todo.priority}</span>
                <div style={styles.actions}>
                  <button style={styles.iconBtn} onClick={() => startEdit(todo)} title="Edit">✏️</button>
                  <button style={styles.iconBtn} onClick={() => handleDelete(todo._id)} title="Delete">🗑️</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function isOverdue(todo) {
  return !todo.completed && todo.dueDate && new Date(todo.dueDate) < new Date();
}

const PRIORITY_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#22c55e' };
const BADGE_STYLES = {
  high: { background: '#fee2e2', color: '#ef4444' },
  medium: { background: '#fef3c7', color: '#d97706' },
  low: { background: '#dcfce7', color: '#16a34a' },
};

const styles = {
  page: { minHeight: '100vh', background: '#f0f2f5', padding: '2rem 1rem', fontFamily: "'Segoe UI', sans-serif" },
  container: { maxWidth: 760, margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  heading: { fontSize: '1.8rem', color: '#1f2937' },
  stats: { color: '#6b7280', fontSize: '0.9rem' },
  error: { background: '#fee2e2', color: '#b91c1c', padding: '0.6rem 1rem', borderRadius: 6, marginBottom: '1rem' },
  filters: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' },
  input: { padding: '0.55rem 0.9rem', border: '1px solid #d1d5db', borderRadius: 6, fontSize: '0.9rem', width: '100%', fontFamily: 'inherit' },
  select: { flex: 1, padding: '0.55rem 0.9rem', border: '1px solid #d1d5db', borderRadius: 6, fontSize: '0.9rem', background: 'white' },
  btnPrimary: { background: '#4f46e5', color: 'white', border: 'none', padding: '0.55rem 1.2rem', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem', whiteSpace: 'nowrap' },
  btnSecondary: { background: '#e5e7eb', color: '#374151', border: 'none', padding: '0.55rem 1.2rem', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' },
  form: { background: 'white', borderRadius: 10, padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', gap: '0.8rem' },
  formTitle: { fontSize: '1.1rem', color: '#4f46e5', marginBottom: '0.2rem' },
  row: { display: 'flex', gap: '0.8rem' },
  list: { listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' },
  item: { background: 'white', borderRadius: 10, padding: '0.9rem 1.2rem', display: 'flex', alignItems: 'center', gap: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', borderLeft: '4px solid transparent' },
  itemContent: { flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' },
  itemTitle: { fontWeight: 500, color: '#1f2937', fontSize: '1rem' },
  itemDesc: { fontSize: '0.82rem', color: '#6b7280' },
  meta: { display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' },
  due: { fontSize: '0.78rem' },
  tag: { background: '#e0e7ff', color: '#4f46e5', fontSize: '0.72rem', padding: '0.15rem 0.5rem', borderRadius: 99 },
  badge: { fontSize: '0.72rem', padding: '0.2rem 0.6rem', borderRadius: 99, textTransform: 'capitalize', fontWeight: 600 },
  actions: { display: 'flex', gap: '0.3rem' },
  iconBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', padding: '0.2rem 0.3rem', borderRadius: 4 },
  center: { textAlign: 'center', padding: '2rem', color: '#9ca3af' },
};
