import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { getTodo, updateTodo, deleteTodo } from '../api';

const PRIORITIES = ['low', 'medium', 'high'];
const PRIORITY_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#22c55e' };

export default function TodoDetail() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const navigate = useNavigate();

  const [todo, setTodo] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) { setError('No todo ID provided.'); setLoading(false); return; }
    getTodo(id)
      .then(({ data }) => { setTodo(data); setLoading(false); })
      .catch(() => { setError('Todo not found.'); setLoading(false); });
  }, [id]);

  const startEdit = () => {
    setForm({
      title: todo.title,
      description: todo.description,
      priority: todo.priority,
      dueDate: todo.dueDate ? todo.dueDate.slice(0, 10) : '',
      tags: todo.tags.join(', '),
    });
    setEditing(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        dueDate: form.dueDate || null,
      };
      const { data } = await updateTodo(id, payload);
      setTodo(data);
      setEditing(false);
    } catch {
      setError('Failed to update todo.');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this todo?')) return;
    await deleteTodo(id);
    navigate('/');
  };

  const toggleComplete = async () => {
    const { data } = await updateTodo(id, { completed: !todo.completed });
    setTodo(data);
  };

  if (loading) return <div style={styles.page}><p style={styles.center}>Loading...</p></div>;
  if (error) return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.errorBox}>{error}</div>
        <Link to="/" style={styles.backLink}>← Back to Todos</Link>
      </div>
    </div>
  );

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <Link to="/" style={styles.backLink}>← Back to Todos</Link>

        <div style={styles.card}>
          {/* Status bar */}
          <div style={{ ...styles.statusBar, background: PRIORITY_COLORS[todo.priority] }}>
            <span style={styles.priorityLabel}>{todo.priority} priority</span>
            <span style={styles.statusBadge}>{todo.completed ? '✅ Completed' : '🔵 Active'}</span>
          </div>

          {editing ? (
            <form onSubmit={handleUpdate} style={styles.form}>
              <h2 style={styles.formTitle}>Edit Todo</h2>
              <input
                style={styles.input}
                placeholder="Title *"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                required
              />
              <textarea
                style={{ ...styles.input, resize: 'vertical', minHeight: 100 }}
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
                placeholder="Tags (comma separated)"
                value={form.tags}
                onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
              />
              <div style={styles.row}>
                <button type="submit" style={styles.btnPrimary}>Save Changes</button>
                <button type="button" style={styles.btnSecondary} onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </form>
          ) : (
            <div style={styles.body}>
              <h1 style={{ ...styles.title, textDecoration: todo.completed ? 'line-through' : 'none' }}>
                {todo.title}
              </h1>

              {todo.description && <p style={styles.description}>{todo.description}</p>}

              <div style={styles.metaGrid}>
                <div style={styles.metaItem}>
                  <span style={styles.metaLabel}>Status</span>
                  <span style={styles.metaValue}>{todo.completed ? 'Completed' : 'Active'}</span>
                </div>
                <div style={styles.metaItem}>
                  <span style={styles.metaLabel}>Priority</span>
                  <span style={{ ...styles.metaValue, color: PRIORITY_COLORS[todo.priority], textTransform: 'capitalize' }}>
                    {todo.priority}
                  </span>
                </div>
                <div style={styles.metaItem}>
                  <span style={styles.metaLabel}>Due Date</span>
                  <span style={{ ...styles.metaValue, color: isOverdue(todo) ? '#ef4444' : 'inherit' }}>
                    {todo.dueDate ? new Date(todo.dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
                    {isOverdue(todo) ? ' ⚠️' : ''}
                  </span>
                </div>
                <div style={styles.metaItem}>
                  <span style={styles.metaLabel}>Created</span>
                  <span style={styles.metaValue}>{new Date(todo.createdAt).toLocaleString()}</span>
                </div>
                <div style={styles.metaItem}>
                  <span style={styles.metaLabel}>Last Updated</span>
                  <span style={styles.metaValue}>{new Date(todo.updatedAt).toLocaleString()}</span>
                </div>
                {todo.tags.length > 0 && (
                  <div style={styles.metaItem}>
                    <span style={styles.metaLabel}>Tags</span>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {todo.tags.map(tag => (
                        <span key={tag} style={styles.tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div style={styles.actions}>
                <button style={styles.btnToggle} onClick={toggleComplete}>
                  {todo.completed ? '↩️ Mark Active' : '✅ Mark Complete'}
                </button>
                <button style={styles.btnPrimary} onClick={startEdit}>✏️ Edit</button>
                <button style={styles.btnDanger} onClick={handleDelete}>🗑️ Delete</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function isOverdue(todo) {
  return !todo.completed && todo.dueDate && new Date(todo.dueDate) < new Date();
}

const styles = {
  page: { minHeight: '100vh', background: '#f0f2f5', padding: '2rem 1rem', fontFamily: "'Segoe UI', sans-serif" },
  container: { maxWidth: 680, margin: '0 auto' },
  backLink: { display: 'inline-block', color: '#4f46e5', textDecoration: 'none', marginBottom: '1.2rem', fontSize: '0.95rem' },
  card: { background: 'white', borderRadius: 12, overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' },
  statusBar: { padding: '0.6rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  priorityLabel: { color: 'white', fontWeight: 600, textTransform: 'capitalize', fontSize: '0.85rem' },
  statusBadge: { color: 'white', fontSize: '0.85rem' },
  body: { padding: '1.8rem' },
  title: { fontSize: '1.6rem', color: '#1f2937', marginBottom: '0.8rem' },
  description: { color: '#4b5563', lineHeight: 1.7, marginBottom: '1.5rem', fontSize: '0.95rem' },
  metaGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.8rem', background: '#f9fafb', borderRadius: 8, padding: '1rem' },
  metaItem: { display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  metaLabel: { fontSize: '0.72rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' },
  metaValue: { fontSize: '0.92rem', color: '#1f2937' },
  tag: { background: '#e0e7ff', color: '#4f46e5', fontSize: '0.72rem', padding: '0.15rem 0.5rem', borderRadius: 99 },
  actions: { display: 'flex', gap: '0.6rem', flexWrap: 'wrap' },
  btnPrimary: { background: '#4f46e5', color: 'white', border: 'none', padding: '0.6rem 1.2rem', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' },
  btnSecondary: { background: '#e5e7eb', color: '#374151', border: 'none', padding: '0.6rem 1.2rem', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' },
  btnToggle: { background: '#ecfdf5', color: '#065f46', border: 'none', padding: '0.6rem 1.2rem', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' },
  btnDanger: { background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '0.6rem 1.2rem', borderRadius: 6, cursor: 'pointer', fontSize: '0.9rem' },
  form: { padding: '1.8rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' },
  formTitle: { fontSize: '1.1rem', color: '#4f46e5' },
  input: { padding: '0.55rem 0.9rem', border: '1px solid #d1d5db', borderRadius: 6, fontSize: '0.9rem', width: '100%', fontFamily: 'inherit' },
  select: { flex: 1, padding: '0.55rem 0.9rem', border: '1px solid #d1d5db', borderRadius: 6, fontSize: '0.9rem', background: 'white' },
  row: { display: 'flex', gap: '0.8rem' },
  errorBox: { background: '#fee2e2', color: '#b91c1c', padding: '1rem', borderRadius: 8, marginBottom: '1rem' },
  center: { textAlign: 'center', padding: '2rem', color: '#9ca3af' },
};
