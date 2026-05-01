import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import Header from '../../components/Header';

// Mock CartContext
vi.mock('../../context/CartContext', () => ({
  useCart: vi.fn(),
}));

import { useCart } from '../../context/CartContext';

/** Build a minimal fake JWT with the given payload */
const makeToken = (payload: object) =>
  `eyJ.${btoa(JSON.stringify(payload))}.sig`;

const mockUseCart = (totalItems = 0) => {
  vi.mocked(useCart).mockReturnValue({
    totalItems,
    cart: [],
    addToCart: vi.fn(),
    removeFromCart: vi.fn(),
    updateQuantity: vi.fn(),
    updateNotes: vi.fn(),
    updateFirstname: vi.fn(),
    clearCart: vi.fn(),
    total: 0,
  });
};

describe('Header', () => {
  beforeEach(() => {
    localStorage.clear();
    mockUseCart();
  });

  describe('Register link visibility', () => {
    it('hides Register link when no user is logged in', () => {
      render(<MemoryRouter><Header /></MemoryRouter>);
      expect(screen.queryByText('Register')).not.toBeInTheDocument();
    });

    it('hides Register link for non-admin users', () => {
      localStorage.setItem('token', makeToken({ username: 'user1', roles: 'ROLE_USER' }));
      render(<MemoryRouter><Header /></MemoryRouter>);
      expect(screen.queryByText('Register')).not.toBeInTheDocument();
    });

    it('shows Register link for ROLE_ADMIN users', () => {
      localStorage.setItem('token', makeToken({ username: 'admin', roles: 'ROLE_ADMIN' }));
      render(<MemoryRouter><Header /></MemoryRouter>);
      expect(screen.getByText('Register')).toBeInTheDocument();
    });

    it('shows Register link for users with ADMIN role (no prefix)', () => {
      localStorage.setItem('token', makeToken({ username: 'admin2', roles: 'ADMIN' }));
      render(<MemoryRouter><Header /></MemoryRouter>);
      expect(screen.getByText('Register')).toBeInTheDocument();
    });
  });

  describe('Auth display', () => {
    it('shows Log In link when no token is present', () => {
      render(<MemoryRouter><Header /></MemoryRouter>);
      expect(screen.getByText('Log In')).toBeInTheDocument();
    });

    it('shows username greeting and Log Out button when logged in', () => {
      localStorage.setItem('username', 'madhav');
      localStorage.setItem('token', makeToken({ username: 'madhav', roles: 'ROLE_USER' }));
      render(<MemoryRouter><Header /></MemoryRouter>);
      expect(screen.getByText('Hi, madhav!')).toBeInTheDocument();
      expect(screen.getByText('Log Out')).toBeInTheDocument();
    });

    it('does not show username greeting when logged out', () => {
      render(<MemoryRouter><Header /></MemoryRouter>);
      expect(screen.queryByText(/Hi,/)).not.toBeInTheDocument();
    });
  });

  describe('Cart badge', () => {
    it('does not show badge when cart is empty', () => {
      mockUseCart(0);
      render(<MemoryRouter><Header /></MemoryRouter>);
      expect(screen.queryByText('0')).not.toBeInTheDocument();
    });

    it('shows badge with correct count when items are in cart', () => {
      mockUseCart(3);
      render(<MemoryRouter><Header /></MemoryRouter>);
      expect(screen.getByText('3')).toBeInTheDocument();
    });
  });
});
