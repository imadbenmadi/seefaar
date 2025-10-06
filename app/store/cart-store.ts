import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface CartItem {
  productId: string
  name: string
  price: number
  image: string
  quantity: number
  storeId?: string
  brand?: string
  discount?: number
  originalPrice?: number
  maxQuantity?: number
  inStock?: boolean
}

interface WishlistItem {
  productId: string
  name: string
  price: number
  image: string
  storeId?: string
  brand?: string
  addedAt: Date
}

interface CartStore {
  // Cart state
  items: CartItem[]
  wishlist: WishlistItem[]
  
  // Cart actions
  addItem: (item: CartItem) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  getTotalAmount: () => number
  getSubtotal: () => number
  getTotalDiscount: () => number
  getItemCount: () => number
  getItemById: (productId: string) => CartItem | undefined
  isItemInCart: (productId: string) => boolean
  getItemsByStore: (storeId: string) => CartItem[]
  clearStoreItems: (storeId: string) => void
  
  // Wishlist actions
  addToWishlist: (item: Omit<WishlistItem, 'addedAt'>) => void
  removeFromWishlist: (productId: string) => void
  clearWishlist: () => void
  isInWishlist: (productId: string) => boolean
  getWishlistCount: () => number
  moveToCart: (productId: string, quantity?: number) => void
  
  // Utility actions
  validateCart: () => { isValid: boolean; errors: string[] }
  getCartSummary: () => {
    itemCount: number
    subtotal: number
    totalDiscount: number
    totalAmount: number
    storeCount: number
  }
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      wishlist: [],
      
      // Cart actions
      addItem: (item) => {
        set((state) => {
          const existingItem = state.items.find((i) => i.productId === item.productId)
          if (existingItem) {
            const newQuantity = existingItem.quantity + item.quantity
            const maxQuantity = item.maxQuantity || existingItem.maxQuantity || 999
            
            if (newQuantity > maxQuantity) {
              // Don't exceed max quantity
              return state
            }
            
            return {
              items: state.items.map((i) =>
                i.productId === item.productId
                  ? { ...i, quantity: newQuantity }
                  : i
              ),
            }
          }
          return { items: [...state.items, item] }
        })
      },
      
      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        }))
      },
      
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId)
          return
        }
        
        set((state) => ({
          items: state.items.map((item) => {
            if (item.productId === productId) {
              const maxQuantity = item.maxQuantity || 999
              const finalQuantity = Math.min(quantity, maxQuantity)
              return { ...item, quantity: finalQuantity }
            }
            return item
          }),
        }))
      },
      
      clearCart: () => {
        set({ items: [] })
      },
      
      getTotalAmount: () => {
        const state = get()
        return state.items.reduce((total, item) => {
          const finalPrice = item.discount && item.discount > 0 
            ? item.price * (1 - item.discount / 100)
            : item.price
          return total + finalPrice * item.quantity
        }, 0)
      },
      
      getSubtotal: () => {
        const state = get()
        return state.items.reduce((total, item) => {
          const price = item.originalPrice || item.price
          return total + price * item.quantity
        }, 0)
      },
      
      getTotalDiscount: () => {
        const state = get()
        return state.items.reduce((total, item) => {
          if (item.discount && item.discount > 0) {
            const originalPrice = item.originalPrice || item.price
            const discountedPrice = item.price * (1 - item.discount / 100)
            return total + (originalPrice - discountedPrice) * item.quantity
          }
          return total
        }, 0)
      },
      
      getItemCount: () => {
        const state = get()
        return state.items.reduce((count, item) => count + item.quantity, 0)
      },
      
      getItemById: (productId) => {
        const state = get()
        return state.items.find(item => item.productId === productId)
      },
      
      isItemInCart: (productId) => {
        const state = get()
        return state.items.some(item => item.productId === productId)
      },
      
      getItemsByStore: (storeId) => {
        const state = get()
        return state.items.filter(item => item.storeId === storeId)
      },
      
      clearStoreItems: (storeId) => {
        set((state) => ({
          items: state.items.filter(item => item.storeId !== storeId)
        }))
      },
      
      // Wishlist actions
      addToWishlist: (item) => {
        set((state) => {
          if (state.wishlist.some(w => w.productId === item.productId)) {
            return state // Already in wishlist
          }
          return {
            wishlist: [...state.wishlist, { ...item, addedAt: new Date() }]
          }
        })
      },
      
      removeFromWishlist: (productId) => {
        set((state) => ({
          wishlist: state.wishlist.filter(item => item.productId !== productId)
        }))
      },
      
      clearWishlist: () => {
        set({ wishlist: [] })
      },
      
      isInWishlist: (productId) => {
        const state = get()
        return state.wishlist.some(item => item.productId === productId)
      },
      
      getWishlistCount: () => {
        const state = get()
        return state.wishlist.length
      },
      
      moveToCart: (productId, quantity = 1) => {
        const state = get()
        const wishlistItem = state.wishlist.find(item => item.productId === productId)
        
        if (wishlistItem) {
          // Add to cart
          get().addItem({
            productId: wishlistItem.productId,
            name: wishlistItem.name,
            price: wishlistItem.price,
            image: wishlistItem.image,
            quantity,
            storeId: wishlistItem.storeId,
            brand: wishlistItem.brand,
          })
          
          // Remove from wishlist
          get().removeFromWishlist(productId)
        }
      },
      
      // Utility actions
      validateCart: () => {
        const state = get()
        const errors: string[] = []
        
        state.items.forEach(item => {
          if (item.quantity <= 0) {
            errors.push(`الكمية غير صحيحة للمنتج: ${item.name}`)
          }
          if (item.maxQuantity && item.quantity > item.maxQuantity) {
            errors.push(`الكمية المطلوبة تتجاوز الحد الأقصى المتاح للمنتج: ${item.name}`)
          }
          if (item.inStock === false) {
            errors.push(`المنتج غير متوفر: ${item.name}`)
          }
        })
        
        return {
          isValid: errors.length === 0,
          errors
        }
      },
      
      getCartSummary: () => {
        const state = get()
        const itemCount = state.items.reduce((count, item) => count + item.quantity, 0)
        const subtotal = state.items.reduce((total, item) => {
          const price = item.originalPrice || item.price
          return total + price * item.quantity
        }, 0)
        const totalDiscount = state.items.reduce((total, item) => {
          if (item.discount && item.discount > 0) {
            const originalPrice = item.originalPrice || item.price
            const discountedPrice = item.price * (1 - item.discount / 100)
            return total + (originalPrice - discountedPrice) * item.quantity
          }
          return total
        }, 0)
        const totalAmount = state.items.reduce((total, item) => {
          const finalPrice = item.discount && item.discount > 0 
            ? item.price * (1 - item.discount / 100)
            : item.price
          return total + finalPrice * item.quantity
        }, 0)
        const storeCount = new Set(state.items.map(item => item.storeId).filter(Boolean)).size
        
        return {
          itemCount,
          subtotal,
          totalDiscount,
          totalAmount,
          storeCount
        }
      },
    }),
    {
      name: 'cart-storage',
      // Only persist items and wishlist to avoid storing functions
      partialize: (state) => ({ 
        items: state.items,
        wishlist: state.wishlist.map(item => ({
          ...item,
          addedAt: item.addedAt instanceof Date ? item.addedAt.toISOString() : item.addedAt
        }))
      }),
      // Restore dates when loading from storage
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.wishlist = state.wishlist.map(item => ({
            ...item,
            addedAt: new Date(item.addedAt)
          }))
        }
      }
    }
  )
) 