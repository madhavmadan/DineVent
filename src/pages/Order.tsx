import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiFetch } from '../utils/api';

interface OrderItem {
  id: number;
  orderid: number;
  itemid: number;
  price: number;
  notes: string;
  firstname: string;
}

interface OrderData {
  id: number;
  ordertime: string;
  pickuptime: string;
  status: string;
  tax: number;
  tip: number;
  pan: string;
  expiryMonth: number;
  expiryYear: number;
}

interface MenuItem {
  id: number;
  name: string;
  price: number;
}

export default function Order() {
  const { id } = useParams();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [menuMap, setMenuMap] = useState<Record<number, MenuItem>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch(`/api/orders/${id}`).then(res => res.json()),
      apiFetch(`/api/items/order/${id}`).then(res => res.json()),  // fetch only this order's items
      apiFetch(`/api/menuitems`).then(res => res.json()),
    ])
      .then(([orderData, orderItems, menuItems]) => {
        setOrder(orderData);
        setItems(orderItems);

        // Build a lookup map: menuItem.id → menuItem
        const map: Record<number, MenuItem> = {};
        (menuItems as MenuItem[]).forEach(m => { map[m.id] = m; });
        setMenuMap(map);

        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={styles.center}>Loading order...</div>;
  if (!order) return <div style={styles.center}>Order not found.</div>;

  const subtotal = items.reduce((sum, item) => {
    const price = item.price ?? menuMap[item.itemid]?.price ?? 0;
    return sum + price;
  }, 0);
  const total = subtotal + (order.tax ?? 0) + (order.tip ?? 0);

  return (
    <main style={styles.main}>
      <h1 style={styles.title}>🧾 Order Receipt</h1>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Order #{order.id}</h2>
        <p><strong>Status:</strong> {order.status}</p>
        {order.ordertime && (
          <p><strong>Order Time:</strong> {new Date(order.ordertime).toLocaleString()}</p>
        )}
        {order.pickuptime && (
          <p><strong>Pickup Time:</strong> {new Date(order.pickuptime).toLocaleString()}</p>
        )}
        <p><strong>Card:</strong> **** **** **** {order.pan?.slice(-4)}</p>
        <p><strong>Expires:</strong> {order.expiryMonth}/{order.expiryYear}</p>
      </section>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Items Ordered</h2>
        {items.length === 0 ? (
          <p>No items found.</p>
        ) : (
          items.map((item, index) => {
            const menuItem = menuMap[item.itemid];
            const dishName = menuItem?.name ?? `Item #${item.itemid}`;
            const price = item.price ?? menuItem?.price ?? 0;

            return (
              <div key={index} style={styles.item}>
                <div style={styles.itemRow}>
                  <span>
                    {item.firstname
                      ? <><strong>{item.firstname}</strong> — {dishName}</>
                      : dishName}
                  </span>
                  <span style={styles.price}>${Number(price).toFixed(2)}</span>
                </div>
                {item.notes && <p style={styles.notes}>Note: {item.notes}</p>}
              </div>
            );
          })
        )}
      </section>

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Summary</h2>
        <p>Subtotal: ${subtotal.toFixed(2)}</p>
        <p>Tax: ${Number(order.tax).toFixed(2)}</p>
        <p>Tip: ${Number(order.tip).toFixed(2)}</p>
        <p style={styles.total}><strong>Total: ${total.toFixed(2)}</strong></p>
      </section>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  main: { padding: '2rem', maxWidth: '700px', margin: '0 auto' },
  title: { color: '#C45200', marginBottom: '1.5rem' },
  sectionTitle: { color: '#C45200', marginTop: 0, marginBottom: '1rem' },
  section: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '1.5rem',
    marginBottom: '1.5rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    borderLeft: '4px solid #E8720C',
  },
  item: { borderBottom: '1px solid #eee', paddingBottom: '0.5rem', marginBottom: '0.5rem' },
  itemRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: '#C45200', fontWeight: 600, whiteSpace: 'nowrap', marginLeft: '1rem' },
  notes: { fontSize: '0.85rem', color: '#666', margin: '0.25rem 0 0' },
  total: { color: '#C45200', fontSize: '1.1rem', marginTop: '0.5rem' },
  center: { textAlign: 'center', padding: '3rem' },
};
