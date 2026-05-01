import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';

function getUsernameFromToken(): string | null {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.username || payload.sub || null;
  } catch {
    return null;
  }
}

export default function Checkout() {
  const { cart, removeFromCart, updateQuantity, updateNotes, updateFirstname, clearCart, total } = useCart();
  const [pan, setPan] = useState('');
  const [expiryMonth, setExpiryMonth] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [tip, setTip] = useState(0);
  const navigate = useNavigate();

  const tax = total * 0.1;
  const grandTotal = total + tax + tip;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Resolve the logged-in user's numeric ID
      let userid: number | null = null;
      const username = getUsernameFromToken();
      if (username) {
        const usersRes = await apiFetch('/api/users');
        if (usersRes.ok) {
          const users: { id: number; username: string }[] = await usersRes.json();
          const match = users.find(
            (u) => u.username.toLowerCase() === username.toLowerCase()
          );
          if (match) userid = match.id;
        }
      }

      // Step 1: Create the order
      const orderRes = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userid,
          pan,
          expiryMonth: parseInt(expiryMonth),
          expiryYear: parseInt(expiryYear),
          tip,
          tax,
          status: 'PENDING',
        }),
      });
      if (!orderRes.ok) throw new Error('Order failed');
      const order = await orderRes.json();

      // Step 2: Submit each item to /api/items/order/{orderid} (repeat for quantity)
      for (const cartItem of cart) {
        for (let q = 0; q < cartItem.quantity; q++) {
          const itemRes = await apiFetch(`/api/items/order/${order.id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify([{
              orderid: order.id,
              itemid: cartItem.menuItem.id,
              price: cartItem.menuItem.price,
              notes: cartItem.notes,
              firstName: cartItem.firstname,
            }]),
          });
          if (!itemRes.ok) {
            const errText = await itemRes.text();
            console.error('Item POST failed:', itemRes.status, errText);
          }
        }
      }

      clearCart();
      navigate(`/order/${order.id}`);
    } catch (err) {
      alert('Failed to place order. Please try again.');
    }
  };

  if (cart.length === 0) return (
    <div style={styles.empty}>
      <h2>Your cart is empty!</h2>
      <p>Go back to the menu and add some items.</p>
    </div>
  );

  return (
    <main style={styles.main}>
      <h1 style={styles.title}>🛒 Checkout</h1>

      <section style={styles.section}>
        <h2>Your Order</h2>
        {cart.map((item, index) => (
          <div key={item.menuItem.id} style={styles.cartItem}>
            <div style={styles.itemInfo}>
              <strong>{item.menuItem.name}</strong>
              <span style={styles.lineTotal}>${(item.menuItem.price * item.quantity).toFixed(2)}</span>
            </div>

            {/* Quantity controls */}
            <div style={styles.quantityRow}>
              <button
                type="button"
                onClick={() => updateQuantity(index, item.quantity - 1)}
                style={styles.qtyBtn}
              >
                −
              </button>
              <span style={styles.qtyValue}>{item.quantity}</span>
              <button
                type="button"
                onClick={() => updateQuantity(index, item.quantity + 1)}
                style={styles.qtyBtn}
              >
                +
              </button>
              <span style={styles.unitPrice}>${item.menuItem.price.toFixed(2)} each</span>
            </div>

            <input
              placeholder="Who is this for? (first name)"
              value={item.firstname}
              onChange={e => updateFirstname(index, e.target.value)}
              style={styles.input}
            />
            <input
              placeholder="Notes (e.g. extra ketchup)"
              value={item.notes}
              onChange={e => updateNotes(index, e.target.value)}
              style={styles.input}
            />
            <button onClick={() => removeFromCart(index)} style={styles.removeBtn}>
              Remove
            </button>
          </div>
        ))}
      </section>

      <section style={styles.section}>
        <h2>Order Summary</h2>
        <p>Subtotal: ${total.toFixed(2)}</p>
        <p>Tax (10%): ${tax.toFixed(2)}</p>
        <div style={styles.tipRow}>
          <label>Tip: $</label>
          <input
            type="number"
            min="0"
            step="0.5"
            value={tip}
            onChange={e => setTip(parseFloat(e.target.value) || 0)}
            style={{ ...styles.input, width: '80px' }}
          />
        </div>
        <p style={styles.grandTotal}><strong>Total: ${grandTotal.toFixed(2)}</strong></p>
      </section>

      <section style={styles.section}>
        <h2>Payment Details</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            placeholder="Card Number (PAN)"
            value={pan}
            onChange={e => setPan(e.target.value)}
            style={styles.input}
            required
            maxLength={16}
          />
          <div style={styles.row}>
            <input
              placeholder="Expiry Month (MM)"
              value={expiryMonth}
              onChange={e => setExpiryMonth(e.target.value)}
              style={styles.input}
              required
              maxLength={2}
            />
            <input
              placeholder="Expiry Year (YYYY)"
              value={expiryYear}
              onChange={e => setExpiryYear(e.target.value)}
              style={styles.input}
              required
              maxLength={4}
            />
          </div>
          <button type="submit" style={styles.submitBtn}>
            Place Order
          </button>
        </form>
      </section>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  main: { padding: '2rem', maxWidth: '700px', margin: '0 auto' },
  title: { color: '#C45200', marginBottom: '1.5rem' },
  section: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '1.5rem',
    marginBottom: '1.5rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  cartItem: {
    borderBottom: '1px solid #eee',
    paddingBottom: '1rem',
    marginBottom: '1rem',
  },
  itemInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.5rem',
  },
  lineTotal: { color: '#C45200', fontWeight: 600 },
  quantityRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.75rem',
  },
  qtyBtn: {
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    border: '1px solid #E8720C',
    background: '#FFF3E0',
    color: '#C45200',
    fontSize: '1.1rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    minWidth: '24px',
    textAlign: 'center',
    fontWeight: 600,
    fontSize: '1rem',
  },
  unitPrice: {
    fontSize: '0.85rem',
    color: '#888',
    marginLeft: '4px',
  },
  input: {
    width: '100%',
    padding: '0.5rem',
    marginBottom: '0.5rem',
    borderRadius: '4px',
    border: '1px solid #ccc',
    fontSize: '0.9rem',
  },
  removeBtn: {
    backgroundColor: '#B84000',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    padding: '0.3rem 0.8rem',
    cursor: 'pointer',
  },
  tipRow: { display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' },
  grandTotal: { color: '#C45200', fontSize: '1.1rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  row: { display: 'flex', gap: '1rem' },
  submitBtn: {
    backgroundColor: '#C45200',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    padding: '0.8rem',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '0.5rem',
  },
  empty: { textAlign: 'center', padding: '3rem' },
};
