import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CartItem = {
  listingId: string;
  title: string;
  price?: number;
  currency?: string;
  quantity: number;
  sellerProfileId?: string;
  imageUrl?: string;
  pricingType?: string;
  listingType?: string;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  removeItem: (listingId: string) => void;
  setQuantity: (listingId: string, quantity: number) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const qty = Math.max(1, item.quantity ?? 1);
        set((state) => {
          const existing = state.items.find((i) => i.listingId === item.listingId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.listingId === item.listingId ? { ...i, quantity: i.quantity + qty } : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                listingId: item.listingId,
                title: item.title,
                price: item.price,
                currency: item.currency,
                quantity: qty,
                sellerProfileId: item.sellerProfileId,
                imageUrl: item.imageUrl,
                pricingType: item.pricingType,
                listingType: item.listingType,
              },
            ],
          };
        });
      },

      removeItem: (listingId) => {
        set((state) => ({ items: state.items.filter((i) => i.listingId !== listingId) }));
      },

      setQuantity: (listingId, quantity) => {
        const q = Math.max(1, quantity);
        set((state) => ({
          items: state.items.map((i) => (i.listingId === listingId ? { ...i, quantity: q } : i)),
        }));
      },

      clear: () => set({ items: [] }),
    }),
    {
      name: 'marketplace-cart',
    },
  ),
);
