import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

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

export default function Header() {
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const username = localStorage.getItem('username');
  const isAdmin = isAdminFromToken();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/');
    window.location.reload();
  };

  return (
    <header style={styles.header}>
      <div style={styles.logo}>🍔🥪 DineVent</div>
      <nav style={styles.nav}>
        <Link to="/" style={styles.link}>Home</Link>
        {isAdmin && <Link to="/register" style={styles.link}>Register</Link>}
        <Link to="/checkout" style={styles.link}>
          Checkout {totalItems > 0 && <span style={styles.badge}>{totalItems}</span>}
        </Link>
        <Link to="/orders" style={styles.link}>Past Orders</Link>
        {username ? (
          <>
            <span style={styles.user}>Hi, {username}!</span>
            <button onClick={handleLogout} style={styles.logoutBtn}>Log Out</button>
          </>
        ) : (
          <Link to="/login" style={styles.link}>Log In</Link>
        )}
      </nav>
    </header>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  header: {
    backgroundColor: '#C45200',
    color: 'white',
    padding: '0 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '60px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  logo: { fontSize: '1.2rem', fontWeight: 'bold' },
  nav: { display: 'flex', gap: '1.5rem', alignItems: 'center' },
  link: { color: 'white', textDecoration: 'none', fontSize: '0.95rem' },
  badge: {
    backgroundColor: '#FFB347',
    color: 'white',
    borderRadius: '50%',
    padding: '2px 6px',
    fontSize: '0.75rem',
    marginLeft: '4px',
  },
  user: { color: '#FFD699', fontWeight: 'bold', fontSize: '0.9rem' },
  logoutBtn: {
    backgroundColor: 'transparent',
    color: 'white',
    border: '1px solid white',
    borderRadius: '4px',
    padding: '0.3rem 0.8rem',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
};
