import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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

interface User {
  id: number;
  username: string;
}

interface ApiOrder {
  id: number;
  userid: number | null;
  ordertime: string | null;
  pickuptime: string | null;
  area: string | null;
  location: string | null;
  tax: number;
  tip: number;
  status: string;
}

export default function Orders() {
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const username = getUsernameFromToken();
  const isLoggedIn = !!localStorage.getItem('token');
  const isAdmin = isAdminFromToken();

  useEffect(() => {
    if (!isLoggedIn || !username) {
      setLoading(false);
      return;
    }

    const loadOrders = async () => {
      try {
        const ordersRes = await apiFetch('/api/orders');
        if (!ordersRes.ok) throw new Error(`Failed to fetch orders (${ordersRes.status})`);
        const allOrders: ApiOrder[] = await ordersRes.json();

        let visibleOrders: ApiOrder[];

        if (isAdmin) {
          // Admins see every order
          visibleOrders = allOrders;
        } else {
          // Regular users: resolve numeric ID and filter
          const usersRes = await apiFetch('/api/users');
          if (!usersRes.ok) throw new Error(`Failed to fetch users (${usersRes.status})`);
          const users: User[] = await usersRes.json();

          const currentUser = users.find(
            (u) => u.username.toLowerCase() === username.toLowerCase()
          );

          if (!currentUser) {
            setError(`Could not find user account for "${username}".`);
            setLoading(false);
            return;
          }

          visibleOrders = allOrders.filter((o) => o.userid == currentUser.id);
        }

        visibleOrders.sort((a, b) => {
          if (a.ordertime && b.ordertime) {
            return new Date(b.ordertime).getTime() - new Date(a.ordertime).getTime();
          }
          return b.id - a.id;
        });

        setOrders(visibleOrders);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [isLoggedIn, username, isAdmin]);

  // Not logged in
  if (!isLoggedIn) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2 style={{ color: '#C45200' }}>Past Orders</h2>
        <p style={{ fontSize: '1.1rem', color: '#555', marginBottom: '24px' }}>
          Please log in to view your past orders.
        </p>
        <Link
          to="/login"
          style={{
            display: 'inline-block',
            padding: '12px 28px',
            background: '#C45200',
            color: '#fff',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '1rem',
          }}
        >
          Log In
        </Link>
      </div>
    );
  }

  if (loading) return <p style={{ padding: '40px', textAlign: 'center' }}>Loading your orders…</p>;
  if (error)   return <p style={{ padding: '40px', textAlign: 'center', color: '#B84000' }}>{error}</p>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 16px' }}>
      <h2 style={{ marginBottom: '20px', color: '#C45200' }}>
        {isAdmin ? 'All Orders' : 'Your Past Orders'}
      </h2>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#555' }}>
          <p>You haven't placed any orders yet.</p>
          <Link to="/" style={{ color: '#C45200', fontWeight: 600 }}>
            Browse the menu
          </Link>
        </div>
      ) : (
        orders.map((order) => (
          <div
            key={order.id}
            style={{
              border: '1px solid #eee',
              borderLeft: '4px solid #E8720C',
              borderRadius: '10px',
              padding: '20px',
              marginBottom: '16px',
              background: '#fff',
              boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <div>
                <strong>Order #{order.id}</strong>
                {order.ordertime && (
                  <span style={{ color: '#888', marginLeft: '12px', fontSize: '0.9rem' }}>
                    {new Date(order.ordertime).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                )}
              </div>
              <div style={{ fontWeight: 600, color: '#C45200', fontSize: '1.1rem' }}>
                ${(Number(order.tax) / 0.1 + Number(order.tax) + Number(order.tip)).toFixed(2)}
              </div>
            </div>

            {(order.area || order.location) && (
              <p style={{ margin: '8px 0 0', color: '#555', fontSize: '0.9rem' }}>
                {[order.area, order.location].filter(Boolean).join(' — ')}
              </p>
            )}

            <div style={{ marginTop: '8px', fontSize: '0.85rem', color: '#888' }}>
              Status: <span style={{ textTransform: 'capitalize', color: '#444' }}>{order.status}</span>
            </div>

            <Link
              to={`/order/${order.id}`}
              style={{
                display: 'inline-block',
                marginTop: '14px',
                padding: '8px 18px',
                background: '#C45200',
                color: '#fff',
                borderRadius: '6px',
                textDecoration: 'none',
                fontSize: '0.9rem',
                fontWeight: 600,
              }}
            >
              View Details
            </Link>
          </div>
        ))
      )}
    </div>
  );
}
