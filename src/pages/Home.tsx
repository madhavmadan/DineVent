import { useEffect, useState } from 'react';
import type { MenuItem } from '../types';
import MenuItemCard from '../components/MenuItemCard';
import { apiFetch } from '../utils/api';

export default function Home() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/menuitems')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch menu items');
        return res.json();
      })
      .then(data => {
        setMenuItems(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={styles.center}>Loading menu...</div>;
  if (error) return <div style={styles.center}>Error: {error}</div>;

  return (
    <main style={styles.main}>
      <h1 style={styles.title}>🍽️ Menu</h1>
      <div style={styles.grid}>
        {menuItems.map(item => (
          <MenuItemCard key={item.id} item={item} />
        ))}
      </div>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  main: {
    padding: '2rem',
  },
  title: {
    color: '#C45200',
    textAlign: 'center',
    marginBottom: '2rem',
  },
  grid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1.5rem',
    justifyContent: 'center',
  },
  center: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
  },
};
