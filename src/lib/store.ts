import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Locale } from '@/i18n';

// Unified Product interface that works with both database schema and legacy components
export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDesc: string;
  description: string;
  price: number;
  originalPrice: number | null;
  images: string[];
  image: string; // Legacy compatibility - first image
  category: { name: string; slug: string };
  stock: number;
  inStock: boolean; // Legacy compatibility
  isActive: boolean;
  isFeatured: boolean;
  sku: string;
  weight: number | null;
  materials: string | null;
  careInstructions: string | null;
  // Legacy compatibility for bilingual fields
  nameEn?: string;
  nameTr?: string;
  descriptionEn?: string;
  descriptionTr?: string;
  shortDescEn?: string;
  shortDescTr?: string;
  materialsEn?: string;
  materialsTr?: string;
  careEn?: string;
  careTr?: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface StoreState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  activeSection: string;
    setActiveSection: (section: string) => void;
    pendingScroll: string | null;
    setPendingScroll: (section: string | null) => void;
    selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  isCheckoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      locale: 'en' as Locale,
      setLocale: (locale) => set({ locale }),
      cart: [],
      addToCart: (product, quantity = 1) =>
        set((state) => {
          const existing = state.cart.find(
            (item) => item.product.id === product.id
          );
          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.product.id === product.id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }
          return { cart: [...state.cart, { product, quantity }] };
        }),
      removeFromCart: (productId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.product.id !== productId),
        })),
      updateQuantity: (productId, quantity) =>
        set((state) => ({
          cart: quantity <= 0
            ? state.cart.filter((item) => item.product.id !== productId)
            : state.cart.map((item) =>
                item.product.id === productId
                  ? { ...item, quantity }
                  : item
              ),
        })),
      clearCart: () => set({ cart: [] }),
      isCartOpen: false,
      setCartOpen: (open) => set({ isCartOpen: open }),
      activeSection: 'home',
            setActiveSection: (section) => set({ activeSection: section }),
            pendingScroll: null,
            setPendingScroll: (section) => set({ pendingScroll: section }),
            selectedProduct: null,
      setSelectedProduct: (product) => set({ selectedProduct: product }),
      isCheckoutOpen: false,
      setCheckoutOpen: (open) => set({ isCheckoutOpen: open }),
    }),
    {
      name: 'coopperia-storage',
      partialize: (state) => ({
        locale: state.locale,
        cart: state.cart,
      }),
    }
  )
);