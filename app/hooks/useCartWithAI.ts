import { useCartStore } from "@/store/cart-store"
import { useState, useEffect, useCallback } from "react"

interface AIRecommendation {
  productId: string
  name: string
  price: number
  image: string
  reason: string
  confidence: number
}

interface UseCartWithAIProps {
  storeId?: string
  enableRecommendations?: boolean
}

export function useCartWithAI({ 
  storeId, 
  enableRecommendations = true 
}: UseCartWithAIProps = {}) {
  const cartStore = useCartStore()
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([])
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false)

  // Get cart summary for current store
  const getStoreCartSummary = useCallback(() => {
    if (!storeId) return cartStore.getCartSummary()
    
    const storeItems = cartStore.getItemsByStore(storeId)
    const itemCount = storeItems.reduce((count, item) => count + item.quantity, 0)
    const subtotal = storeItems.reduce((total, item) => {
      const price = item.originalPrice || item.price
      return total + price * item.quantity
    }, 0)
    const totalDiscount = storeItems.reduce((total, item) => {
      if (item.discount && item.discount > 0) {
        const originalPrice = item.originalPrice || item.price
        const discountedPrice = item.price * (1 - item.discount / 100)
        return total + (originalPrice - discountedPrice) * item.quantity
      }
      return total
    }, 0)
    const totalAmount = storeItems.reduce((total, item) => {
      const finalPrice = item.discount && item.discount > 0 
        ? item.price * (1 - item.discount / 100)
        : item.price
      return total + finalPrice * item.quantity
    }, 0)

    return {
      itemCount,
      subtotal,
      totalDiscount,
      totalAmount,
      storeCount: 1
    }
  }, [storeId, cartStore])

  // Generate AI recommendations based on cart and wishlist
  const generateRecommendations = useCallback(async () => {
    if (!enableRecommendations) return

    setIsLoadingRecommendations(true)
    try {
      const cartItems = storeId ? cartStore.getItemsByStore(storeId) : cartStore.items
      const wishlistItems = storeId 
        ? cartStore.wishlist.filter(item => item.storeId === storeId)
        : cartStore.wishlist

      // Create a prompt for AI recommendations
      const prompt = `Based on the following cart and wishlist items, suggest 3-5 complementary products:

Cart Items: ${cartItems.map(item => `${item.name} (${item.brand || 'Unknown'})`).join(', ')}
Wishlist Items: ${wishlistItems.map(item => `${item.name} (${item.brand || 'Unknown'})`).join(', ')}

Please suggest products that would complement the existing items or are commonly bought together.`

      // This would call your AI service (Gemini or similar)
      // For now, we'll simulate recommendations
      const mockRecommendations: AIRecommendation[] = [
        {
          productId: 'rec-1',
          name: 'منتج موصى به 1',
          price: 50000,
          image: '/placeholder.jpg',
          reason: 'يتم شراؤه عادة مع المنتجات في سلة التسوق',
          confidence: 0.85
        },
        {
          productId: 'rec-2',
          name: 'منتج موصى به 2',
          price: 75000,
          image: '/placeholder.jpg',
          reason: 'مكمل للمنتجات في المفضلة',
          confidence: 0.72
        }
      ]

      setRecommendations(mockRecommendations)
    } catch (error) {
      console.error('Error generating recommendations:', error)
    } finally {
      setIsLoadingRecommendations(false)
    }
  }, [storeId, cartStore, enableRecommendations])

  // Smart cart optimization suggestions
  const getCartOptimizations = useCallback(() => {
    const cartItems = storeId ? cartStore.getItemsByStore(storeId) : cartStore.items
    const optimizations: string[] = []

    // Check for quantity optimizations
    cartItems.forEach(item => {
      if (item.quantity === 1 && item.maxQuantity && item.maxQuantity > 1) {
        optimizations.push(`يمكنك شراء المزيد من ${item.name} للحصول على خصم أفضل`)
      }
    })

    // Check for bundle opportunities
    if (cartItems.length >= 3) {
      optimizations.push('يمكنك الحصول على خصم إضافي عند شراء 3 منتجات أو أكثر')
    }

    // Check for store-specific promotions
    if (storeId && cartItems.length > 0) {
      optimizations.push('تأكد من التحقق من العروض الخاصة بهذا المتجر')
    }

    return optimizations
  }, [storeId, cartStore])

  // Add recommended item to cart
  const addRecommendationToCart = useCallback((recommendation: AIRecommendation, quantity = 1) => {
    cartStore.addItem({
      productId: recommendation.productId,
      name: recommendation.name,
      price: recommendation.price,
      image: recommendation.image,
      quantity,
      storeId
    })
  }, [cartStore, storeId])

  // Add recommended item to wishlist
  const addRecommendationToWishlist = useCallback((recommendation: AIRecommendation) => {
    cartStore.addToWishlist({
      productId: recommendation.productId,
      name: recommendation.name,
      price: recommendation.price,
      image: recommendation.image,
      storeId
    })
  }, [cartStore, storeId])

  // Generate recommendations when cart or wishlist changes
  useEffect(() => {
    if (enableRecommendations) {
      generateRecommendations()
    }
  }, [cartStore.items, cartStore.wishlist, generateRecommendations, enableRecommendations])

  return {
    // Cart store methods
    ...cartStore,
    
    // AI-enhanced methods
    getStoreCartSummary,
    recommendations,
    isLoadingRecommendations,
    generateRecommendations,
    getCartOptimizations,
    addRecommendationToCart,
    addRecommendationToWishlist,
    
    // Store-specific helpers
    storeItems: storeId ? cartStore.getItemsByStore(storeId) : cartStore.items,
    storeWishlist: storeId 
      ? cartStore.wishlist.filter(item => item.storeId === storeId)
      : cartStore.wishlist,
    isStoreItemInCart: (productId: string) => {
      const item = cartStore.getItemById(productId)
      return item ? item.storeId === storeId : false
    }
  }
}
