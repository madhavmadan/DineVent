import type { MenuItem } from '../types';
import { useCart } from '../context/CartContext';

interface Props {
  item: MenuItem;
}

export default function MenuItemCard({ item }: Props) {
  const { addToCart } = useCart();

  return (
    <div style={styles.card}>
      <img
        src={item.imageurl}
        alt={item.name}
        style={styles.image}
        onError={(e) => {
          (e.target as HTMLImageElement).src = 'https://placehold.co/300x200?text=No+Image';
        }}
      />
      <div style={styles.body}>
        <h3 style={styles.name}>{item.name}</h3>
        <p style={styles.description}>{item.description}</p>
        <div style={styles.footer}>
          <span style={styles.price}>${item.price.toFixed(2)}</span>
          <button style={styles.button} onClick={() => addToCart(item)}>
            Add
          </button>
        </div>
      </div>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  card: {
    backgroundColor: '#FFF8F2',
    borderRadius: '8px',
    overflow: 'hidden',
    width: '280px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid #FFE0C2',
  },
  image: {
    width: '100%',
    height: '180px',
    objectFit: 'cover',
  },
  body: {
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    flex: 1,
  },
  name: {
    color: '#C45200',
    margin: 0,
    fontSize: '1.1rem',
  },
  description: {
    fontSize: '0.85rem',
    color: '#444',
    flex: 1,
    margin: 0,
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '0.5rem',
  },
  price: {
    fontWeight: 'bold',
    fontSize: '1rem',
    color: '#C45200',
  },
  button: {
    backgroundColor: '#E8720C',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    padding: '0.4rem 1rem',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
};
