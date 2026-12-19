import { useEffect, useState } from 'react';

const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:3000' : '/api')
).replace(/\/$/, '');

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');

  // State khusus saran AI (Human-in-the-Loop)
  const [aiReason, setAiReason] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const fetchTasks = async (jwt) => {
    const res = await fetch(`${API_URL}/tasks`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    if (res.status === 401) {
      localStorage.removeItem('token');
      setToken('');
      return;
    }
    setTasks(await res.json());
  };

  useEffect(() => {
    if (token) fetchTasks(token);
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Login gagal');
        return;
      }
      localStorage.setItem('token', data.access_token);
      setToken(data.access_token);
    } catch {
      setError('Gagal terhubung ke backend');
    }
  };

  const handleSuggestAi = async () => {
    if (!title || title.trim().length < 3) {
      setAiError('Isi judul task minimal 3 karakter sebelum meminta saran AI.');
      return;
    }
    setAiLoading(true);
    setAiError('');
    setAiReason('');

    try {
      const res = await fetch(`${API_URL}/ai/suggest-priority`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.message || 'Gagal mendapatkan saran AI.');
      } else {
        // Mengisi draf form, BELUM disimpan ke daftar task/database
        setPriority(data.priority);
        setAiReason(data.reason);
      }
    } catch {
      setAiError('Gagal terhubung ke endpoint AI backend.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, description, priority }),
    });
    if (res.ok) {
      const created = await res.json();
      setTasks([...tasks, created]);
      setTitle('');
      setDescription('');
      setPriority('medium');
      setAiReason('');
      setAiError('');
    }
  };

  if (!token) {
    return (
      <div style={{ maxWidth: 360, margin: '60px auto', fontFamily: 'sans-serif' }}>
        <h2>Login Task Manager</h2>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" required style={{ padding: 8 }} />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required style={{ padding: 8 }} />
          <button type="submit" style={{ padding: 10, cursor: 'pointer' }}>Login</button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 640, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Task Manager + AI Priority</h2>
        <button
          onClick={() => {
            localStorage.removeItem('token');
            setToken('');
          }}
          style={{ padding: '6px 12px', cursor: 'pointer' }}
        >
          Logout
        </button>
      </div>

      <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24, padding: 16, border: '1px solid #ddd', borderRadius: 8 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Judul task (min 3 karakter)"
          required
          style={{ padding: 8 }}
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Deskripsi task (opsional)"
          rows={3}
          style={{ padding: 8 }}
        />

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ padding: 8, flex: 1 }}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button
            type="button"
            onClick={handleSuggestAi}
            disabled={aiLoading}
            style={{ padding: '8px 14px', cursor: 'pointer', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 4 }}
          >
            {aiLoading ? 'Menganalisis...' : '✨ Saran Prioritas AI'}
          </button>
        </div>

        {aiError && (
          <div style={{ padding: 10, backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: 4, fontSize: 14 }}>
            <strong>Error AI:</strong> {aiError}
          </div>
        )}

        {aiReason && (
          <div style={{ padding: 10, backgroundColor: '#eff6ff', color: '#1e40af', borderRadius: 4, fontSize: 14 }}>
            <strong>Draf Saran AI ({priority.toUpperCase()}):</strong> {aiReason}
            <div style={{ fontSize: 12, marginTop: 4, color: '#475569' }}>
              *Periksa draf prioritas di atas, lalu tekan "Simpan Task" untuk menyimpan.
            </div>
          </div>
        )}

        <button type="submit" style={{ padding: 10, cursor: 'pointer', fontWeight: 'bold' }}>
          Simpan Task
        </button>
      </form>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {tasks.map((t) => (
          <li key={t.id} style={{ border: '1px solid #ccc', padding: 12, marginBottom: 8, borderRadius: 6 }}>
            <strong>{t.title}</strong> <span style={{ fontSize: 12 }}>[{t.priority.toUpperCase()}]</span>
            {t.description && <p style={{ margin: '4px 0 0', color: '#666' }}>{t.description}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}