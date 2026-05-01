import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import Checkout from '../../pages/Checkout';

vi.mock('../../context/CartContext', () => ({
  useCart: vi.fn(),
}));

vi.mock('../../utils/api', () => ({
  apiFetch: vi.fn(),
}));

import { useCart } from '../../context/CartContext';

const mockMenuItem = (id = 1, name = 'Philly Burger', price = 10.00) => ({
  id,
  name,
  price,
  description: 'A tasty burger',
  imageurl: '',
});

const baseCartMock = (overrides = {}) => ({
  cart: [],
  total: 0,
  totalItems: 0,
  addToCart: vi.fn(),
  removeFromCart: vi.fn(),
  updateQuantity: vi.fn(),
  updateNotes: vi.fn(),
  updateFirstname: vi.fn(),
  clearCart: vi.fn(),
  ...overrides,
});

describe('Checkout', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('Empty cart', () => {
    it('shows empty cart message when cart has no items', () => {
      vi.mocked(useCart).mockReturnValue(baseCartMock());
      render(<MemoryRouter><Checkout /></MemoryRouter>);
      expect(screen.getByText('Your cart is empty!')).toBeInTheDocument();
    });

    it('prompts user to go back to the menu', () => {
      vi.mocked(useCart).mockReturnValue(baseCartMock());
      render(<MemoryRouter><Checkout /></MemoryRouter>);
      expect(screen.getByText('Go back to the menu and add some items.')).toBeInTheDocument();
    });
  });

  describe('Cart with items', () => {
    const singleItemCart = () =>
      baseCartMock({
        cart: [{ menuItem: mockMenuItem(), quantity: 2, notes: '', firstname: '' }],
        total: 20.00,
        totalItems: 2,
      });

    it('displays item name', () => {
      vi.mocked(useCart).mockReturnValue(singleItemCart());
      render(<MemoryRouter><Checkout /></MemoryRouter>);
      expect(screen.getByText('Philly Burger')).toBeInTheDocument();
    });

    it('shows current quantity', () => {
      vi.mocked(useCart).mockReturnValue(singleItemCart());
      render(<MemoryRouter><Checkout /></MemoryRouter>);
      expect(screen.getByText('2')).toBeInTheDocument();
    });

    it('shows line total for quantity × price', () => {
      vi.mocked(useCart).mockReturnValue(singleItemCart());
      render(<MemoryRouter><Checkout /></MemoryRouter>);
      expect(screen.getByText('$20.00')).toBeInTheDocument();
    });

    it('calls updateQuantity with incremented value when + is clicked', () => {
      const updateQuantity = vi.fn();
      vi.mocked(useCart).mockReturnValue(baseCartMock({
        cart: [{ menuItem: mockMenuItem(), quantity: 1, notes: '', firstname: '' }],
        total: 10.00,
        totalItems: 1,
        updateQuantity,
      }));

      render(<MemoryRouter><Checkout /></MemoryRouter>);
      fireEvent.click(screen.getByText('+'));
      expect(updateQuantity).toHaveBeenCalledWith(0, 2);
    });

    it('calls updateQuantity with decremented value when − is clicked', () => {
      const updateQuantity = vi.fn();
      vi.mocked(useCart).mockReturnValue(baseCartMock({
        cart: [{ menuItem: mockMenuItem(), quantity: 2, notes: '', firstname: '' }],
        total: 20.00,
        totalItems: 2,
        updateQuantity,
      }));

      render(<MemoryRouter><Checkout /></MemoryRouter>);
      fireEvent.click(screen.getByText('−'));
      expect(updateQuantity).toHaveBeenCalledWith(0, 1);
    });

    it('calls removeFromCart when Remove button is clicked', () => {
      const removeFromCart = vi.fn();
      vi.mocked(useCart).mockReturnValue(baseCartMock({
        cart: [{ menuItem: mockMenuItem(), quantity: 1, notes: '', firstname: '' }],
        total: 10.00,
        totalItems: 1,
        removeFromCart,
      }));

      render(<MemoryRouter><Checkout /></MemoryRouter>);
      fireEvent.click(screen.getByText('Remove'));
      expect(removeFromCart).toHaveBeenCalledWith(0);
    });
  });

  describe('Order summary calculations', () => {
    const setupCart = (total: number) => {
      vi.mocked(useCart).mockReturnValue(baseCartMock({
        cart: [{ menuItem: mockMenuItem(1, 'Burger', total), quantity: 1, notes: '', firstname: '' }],
        total,
        totalItems: 1,
      }));
    };

    it('shows subtotal matching cart total', () => {
      setupCart(20.00);
      render(<MemoryRouter><Checkout /></MemoryRouter>);
      expect(screen.getByText('Subtotal: $20.00')).toBeInTheDocument();
    });

    it('calculates tax as 10% of subtotal', () => {
      setupCart(20.00);
      render(<MemoryRouter><Checkout /></MemoryRouter>);
      expect(screen.getByText('Tax (10%): $2.00')).toBeInTheDocument();
    });

    it('shows grand total as subtotal + tax when tip is 0', () => {
      setupCart(20.00);
      render(<MemoryRouter><Checkout /></MemoryRouter>);
      expect(screen.getByText(/Total: \$22\.00/)).toBeInTheDocument();
    });

    it('updates grand total when tip is entered', () => {
      setupCart(20.00);
      render(<MemoryRouter><Checkout /></MemoryRouter>);

      const tipInput = screen.getByDisplayValue('0');
      fireEvent.change(tipInput, { target: { value: '5' } });

      // subtotal 20 + tax 2 + tip 5 = 27
      expect(screen.getByText(/Total: \$27\.00/)).toBeInTheDocument();
    });
  });

  describe('Payment form', () => {
    it('renders card number, expiry month and year inputs', () => {
      vi.mocked(useCart).mockReturnValue(baseCartMock({
        cart: [{ menuItem: mockMenuItem(), quantity: 1, notes: '', firstname: '' }],
        total: 10.00,
        totalItems: 1,
      }));

      render(<MemoryRouter><Checkout /></MemoryRouter>);
      expect(screen.getByPlaceholderText('Card Number (PAN)')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Expiry Month (MM)')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Expiry Year (YYYY)')).toBeInTheDocument();
    });

    it('shows Place Order button', () => {
      vi.mocked(useCart).mockReturnValue(baseCartMock({
        cart: [{ menuItem: mockMenuItem(), quantity: 1, notes: '', firstname: '' }],
        total: 10.00,
        totalItems: 1,
      }));

      render(<MemoryRouter><Checkout /></MemoryRouter>);
      expect(screen.getByText('Place Order')).toBeInTheDocument();
    });
  });
});
