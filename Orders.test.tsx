import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import Orders from '../../pages/Orders';

vi.mock('../../utils/api', () => ({
  apiFetch: vi.fn(),
}));

import { apiFetch } from '../../utils/api';

const makeToken = (payload: object) =>
  `eyJ.${btoa(JSON.stringify(payload))}.sig`;

const mockUsers = [
  { id: 1, username: 'user1' },
  { id: 2, username: 'admin' },
];

const mockOrders = [
  {
    id: 1001,
    userid: 1,
    ordertime: '2025-01-01T10:00:00',
    pickuptime: null,
    area: null,
    location: null,
    tax: 2.5,
    tip: 0,
    status: 'COMPLETED',
  },
  {
    id: 1002,
    userid: 2,
    ordertime: '2025-01-02T10:00:00',
    pickuptime: null,
    area: null,
    location: null,
    tax: 1.5,
    tip: 0,
    status: 'PENDING',
  },
];

describe('Orders', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('shows login prompt when no token is present', () => {
    render(<MemoryRouter><Orders /></MemoryRouter>);
    expect(screen.getByText('Please log in to view your past orders.')).toBeInTheDocument();
    expect(screen.getByText('Log In')).toBeInTheDocument();
  });

  describe('Admin view', () => {
    it('shows "All Orders" heading for admin users', async () => {
      localStorage.setItem('token', makeToken({ username: 'admin', roles: 'ROLE_ADMIN' }));

      vi.mocked(apiFetch).mockResolvedValue({
        ok: true,
        json: async () => mockOrders,
      } as any);

      render(<MemoryRouter><Orders /></MemoryRouter>);

      await waitFor(() => {
        expect(screen.getByText('All Orders')).toBeInTheDocument();
      });
    });

    it('displays every order for admin users', async () => {
      localStorage.setItem('token', makeToken({ username: 'admin', roles: 'ROLE_ADMIN' }));

      vi.mocked(apiFetch).mockResolvedValue({
        ok: true,
        json: async () => mockOrders,
      } as any);

      render(<MemoryRouter><Orders /></MemoryRouter>);

      await waitFor(() => {
        expect(screen.getByText('Order #1001')).toBeInTheDocument();
        expect(screen.getByText('Order #1002')).toBeInTheDocument();
      });
    });
  });

  describe('Regular user view', () => {
    it('shows "Your Past Orders" heading for non-admin users', async () => {
      localStorage.setItem('token', makeToken({ username: 'user1', roles: 'ROLE_USER' }));

      // First call: orders, second call: users
      vi.mocked(apiFetch)
        .mockResolvedValueOnce({ ok: true, json: async () => mockOrders } as any)
        .mockResolvedValueOnce({ ok: true, json: async () => mockUsers } as any);

      render(<MemoryRouter><Orders /></MemoryRouter>);

      await waitFor(() => {
        expect(screen.getByText('Your Past Orders')).toBeInTheDocument();
      });
    });

    it('only shows orders belonging to the logged-in user', async () => {
      localStorage.setItem('token', makeToken({ username: 'user1', roles: 'ROLE_USER' }));

      vi.mocked(apiFetch)
        .mockResolvedValueOnce({ ok: true, json: async () => mockOrders } as any)
        .mockResolvedValueOnce({ ok: true, json: async () => mockUsers } as any);

      render(<MemoryRouter><Orders /></MemoryRouter>);

      await waitFor(() => {
        expect(screen.getByText('Order #1001')).toBeInTheDocument();
      });
      expect(screen.queryByText('Order #1002')).not.toBeInTheDocument();
    });

    it('shows empty state when user has no orders', async () => {
      localStorage.setItem('token', makeToken({ username: 'user1', roles: 'ROLE_USER' }));

      vi.mocked(apiFetch)
        .mockResolvedValueOnce({ ok: true, json: async () => [] } as any)
        .mockResolvedValueOnce({ ok: true, json: async () => mockUsers } as any);

      render(<MemoryRouter><Orders /></MemoryRouter>);

      await waitFor(() => {
        expect(screen.getByText("You haven't placed any orders yet.")).toBeInTheDocument();
      });
    });
  });

  describe('Order total calculation', () => {
    it('derives total from tax (subtotal = tax / 0.1)', async () => {
      localStorage.setItem('token', makeToken({ username: 'admin', roles: 'ROLE_ADMIN' }));

      // tax = 2.50, so subtotal = 25.00, total = 27.50
      vi.mocked(apiFetch).mockResolvedValue({
        ok: true,
        json: async () => [{ ...mockOrders[0], tax: 2.50, tip: 0 }],
      } as any);

      render(<MemoryRouter><Orders /></MemoryRouter>);

      await waitFor(() => {
        expect(screen.getByText('$27.50')).toBeInTheDocument();
      });
    });

    it('includes tip in the displayed total', async () => {
      localStorage.setItem('token', makeToken({ username: 'admin', roles: 'ROLE_ADMIN' }));

      // tax = 2.50 (subtotal 25.00), tip = 5.00 → total = 32.50
      vi.mocked(apiFetch).mockResolvedValue({
        ok: true,
        json: async () => [{ ...mockOrders[0], tax: 2.50, tip: 5.00 }],
      } as any);

      render(<MemoryRouter><Orders /></MemoryRouter>);

      await waitFor(() => {
        expect(screen.getByText('$32.50')).toBeInTheDocument();
      });
    });
  });
});
