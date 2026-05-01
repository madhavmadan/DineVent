import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function isAdminFromToken(): boolean {
  const token = localStorage.getItem('token');
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const roles: string = payload.roles || '';
    return roles.includes('ROLE_ADMIN') || roles.includes('ADMIN');
  } catch {
    return false;
  }
}

export default function Register() {
  const [form, setForm] = useState({
    first: '',
    last: '',
    username: '',
    email: '',
    phone: '',
    imageurl: '',
    password: '',
    pan: '',
    expiryMonth: '',
    expiryYear: '',
  });
  const [selectedRoles, setSelectedRoles] = useState<string[]>(['USER']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdminFromToken()) {
      navigate('/', { replace: true });
    }
  }, [navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRolesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = Array.from(e.target.selectedOptions).map(o => o.value);
    setSelectedRoles(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const body: Record<string, unknown> = {
        first: form.first,
        last: form.last,
        username: form.username,
        email: form.email,
        password: form.password,
        roles: selectedRoles.join(','),
      };

      if (form.phone)       body.phone = form.phone;
      if (form.imageurl)    body.imageurl = form.imageurl;
      if (form.pan)         body.pan = form.pan;
      if (form.expiryMonth) body.expiryMonth = parseInt(form.expiryMonth);
      if (form.expiryYear)  body.expiryYear  = parseInt(form.expiryYear);

      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        setError('Registration failed. Username may already exist.');
        setLoading(false);
        return;
      }

      alert('Registration successful! Please log in.');
      navigate('/login');
    } catch {
      setError('Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={styles.main}>
      <div style={styles.card}>
        <h1 style={styles.title}>📝 Register</h1>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>

          {/* ── Personal Info ─────────────────────────────── */}
          <div style={styles.grid}>
            <div style={styles.field}>
              <label style={styles.label}>* First Name *</label>
              <input style={styles.input} name="first" placeholder="First Name"
                value={form.first} onChange={handleChange} required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>* Last Name *</label>
              <input style={styles.input} name="last" placeholder="Last Name"
                value={form.last} onChange={handleChange} required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>* Username *</label>
              <input style={styles.input} name="username" placeholder="Username"
                value={form.username} onChange={handleChange} required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>* Email *</label>
              <input style={styles.input} name="email" type="email" placeholder="Email"
                value={form.email} onChange={handleChange} required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Phone</label>
              <input style={styles.input} name="phone" placeholder="Phone"
                value={form.phone} onChange={handleChange} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Image URL</label>
              <input style={styles.input} name="imageurl" placeholder="Image URL"
                value={form.imageurl} onChange={handleChange} />
            </div>
          </div>

          {/* ── Password ──────────────────────────────────── */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Password</h2>
            <div style={styles.field}>
              <label style={styles.label}>* Password *</label>
              <input style={styles.input} name="password" type="password" placeholder="Password"
                value={form.password} onChange={handleChange} required />
            </div>
          </div>

          {/* ── Roles ─────────────────────────────────────── */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Roles</h2>
            <div style={styles.rolesRow}>
              <label style={styles.label}>Roles:</label>
              <div>
                <select
                  multiple
                  value={selectedRoles}
                  onChange={handleRolesChange}
                  style={styles.multiSelect}
                >
                  <option value="ADMIN">ADMIN</option>
                  <option value="USER">USER</option>
                  <option value="SERVER">SERVER</option>
                </select>
                <p style={styles.hint}>(Hold Ctrl or Cmd to select multiple)</p>
              </div>
            </div>
          </div>

          {/* ── Payment Info ──────────────────────────────── */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Payment Information</h2>
            <div style={styles.paymentGrid}>
              <div style={styles.field}>
                <label style={styles.label}>Card Number</label>
                <input style={styles.input} name="pan" placeholder="PAN"
                  value={form.pan} onChange={handleChange} maxLength={16} />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Expiry Month</label>
                <input style={styles.input} name="expiryMonth" placeholder="Expiry Month"
                  value={form.expiryMonth} onChange={handleChange} maxLength={2} />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Expiry Year</label>
                <input style={styles.input} name="expiryYear" placeholder="Expiry Year"
                  value={form.expiryYear} onChange={handleChange} maxLength={4} />
              </div>
            </div>
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <p style={styles.loginHint}>
          Already have an account? <a href="/login" style={styles.hintLink}>Log In</a>
        </p>
      </div>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  main: {
    display: 'flex',
    justifyContent: 'center',
    padding: '2rem',
    minHeight: 'calc(100vh - 60px)',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '2rem',
    width: '100%',
    maxWidth: '640px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
    alignSelf: 'flex-start',
  },
  title: { color: '#C45200', marginBottom: '1.5rem', textAlign: 'center' },
  form: { display: 'flex', flexDirection: 'column', gap: '0' },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.75rem 1.5rem',
    marginBottom: '1.5rem',
  },
  paymentGrid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr',
    gap: '0.75rem 1rem',
  },
  field: { display: 'flex', flexDirection: 'column', gap: '0.25rem' },
  section: {
    borderTop: '1px solid #eee',
    paddingTop: '1.25rem',
    marginBottom: '1.25rem',
  },
  sectionTitle: { fontSize: '1.2rem', color: '#C45200', marginBottom: '1rem' },
  label: { fontWeight: 'bold', fontSize: '0.85rem', color: '#333' },
  input: {
    padding: '0.5rem 0.6rem',
    borderRadius: '4px',
    border: '1px solid #ccc',
    fontSize: '0.95rem',
    width: '100%',
    boxSizing: 'border-box',
  },
  rolesRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '2rem',
  },
  multiSelect: {
    width: '180px',
    height: '96px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '0.95rem',
    padding: '4px',
    accentColor: '#C45200',
  },
  hint: { fontSize: '0.78rem', color: '#666', marginTop: '4px' },
  button: {
    backgroundColor: '#C45200',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    padding: '0.75rem',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '1.5rem',
  },
  error: {
    backgroundColor: '#FFF3E0',
    color: '#B84000',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
  loginHint: { textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' },
  hintLink: { color: '#C45200' },
};
