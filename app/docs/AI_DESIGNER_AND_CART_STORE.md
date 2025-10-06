# AI Designer and Enhanced Cart Store Documentation

## AI Designer Overview

The AI Designer is a powerful tool that allows store administrators to customize their website components using artificial intelligence. It leverages Google's Gemini AI to generate new component code based on natural language descriptions.

### How AI Designer Works

#### 1. Component Selection
- **Live Preview**: The AI designer displays a live preview of the website with clickable components
- **Interactive Components**: Each component (header, hero, categories, product cards, footer) has a pencil overlay that appears on hover
- **Visual Feedback**: Clicking a component opens a design dialog with customization options

#### 2. AI-Powered Customization
- **Quick Suggestions**: Pre-defined suggestion buttons for common changes
- **Natural Language Input**: Text area for custom prompts in natural language
- **Real-time Preview**: Generated code is previewed immediately

#### 3. Gemini AI Integration
```typescript
// Example API call to Gemini
const aiCode = await generateComponentWithGemini(prompt, originalCode)
```

#### 4. Version Management
- **Component Versions**: All AI-generated designs are saved as component versions
- **Status Tracking**: Versions have statuses: `pending`, `approved`, `rejected`
- **Approval Workflow**: Only approved versions are applied to the live site

#### 5. Database Schema
```prisma
model ComponentVersion {
  id            String   @id @default(cuid())
  componentName String
  originalCode  String
  aiCode        String
  prompt        String
  status        String   @default("pending")
  createdById   String?
  approvedById  String?
  createdAt     DateTime @default(now())
  approvedAt    DateTime?
  storeId       String?
  store         Store?   @relation(fields: [storeId], references: [id])
}
```

### AI Designer Features

#### Supported Components
1. **Header**: Navigation, logo, search, user actions
2. **Hero Section**: Welcome message, call-to-action buttons
3. **Categories**: Category grid with images and descriptions
4. **Product Cards**: Product display with pricing and actions
5. **Footer**: Contact information, links, social media

#### Quick Suggestions
Each component comes with pre-defined suggestions:
- Header: "اجعل الخلفية داكنة مع نص أبيض", "أضف شعار للمتجر"
- Hero: "غير الألوان إلى تدرج أخضر", "أضف صورة خلفية"
- Categories: "اجعل الفئات في صف واحد", "أضف صور للفئات"
- Product Cards: "أضف تأثير hover للبطاقة", "اجعل البطاقة مع ظل خفيف"
- Footer: "اجعل الخلفية أفتح", "أضف أيقونات التواصل الاجتماعي"

## Enhanced Cart Store

The cart store has been significantly enhanced with new features and better state management.

### New Features

#### 1. Enhanced CartItem Interface
```typescript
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
```

#### 2. Wishlist Functionality
```typescript
interface WishlistItem {
  productId: string
  name: string
  price: number
  image: string
  storeId?: string
  brand?: string
  addedAt: Date
}
```

#### 3. New Cart Actions
- `getSubtotal()`: Calculate subtotal before discounts
- `getTotalDiscount()`: Calculate total discount amount
- `getItemCount()`: Get total number of items
- `getItemById()`: Find specific item by ID
- `isItemInCart()`: Check if item is in cart
- `getItemsByStore()`: Get items for specific store
- `clearStoreItems()`: Clear items for specific store

#### 4. Wishlist Actions
- `addToWishlist()`: Add item to wishlist
- `removeFromWishlist()`: Remove item from wishlist
- `clearWishlist()`: Clear entire wishlist
- `isInWishlist()`: Check if item is in wishlist
- `getWishlistCount()`: Get wishlist item count
- `moveToCart()`: Move item from wishlist to cart

#### 5. Utility Actions
- `validateCart()`: Validate cart items and return errors
- `getCartSummary()`: Get comprehensive cart summary

### Usage Examples

#### Basic Cart Operations
```typescript
import { useCartStore } from '@/store/cart-store'

const { 
  items, 
  addItem, 
  removeItem, 
  updateQuantity, 
  getTotalAmount,
  getItemCount 
} = useCartStore()

// Add item to cart
addItem({
  productId: '123',
  name: 'iPhone 15',
  price: 150000,
  image: '/iphone.jpg',
  quantity: 1,
  storeId: 'store-1',
  brand: 'Apple',
  discount: 10
})

// Get cart summary
const summary = getCartSummary()
console.log(summary)
// {
//   itemCount: 5,
//   subtotal: 750000,
//   totalDiscount: 75000,
//   totalAmount: 675000,
//   storeCount: 2
// }
```

#### Wishlist Operations
```typescript
const { 
  wishlist, 
  addToWishlist, 
  removeFromWishlist, 
  isInWishlist,
  moveToCart 
} = useCartStore()

// Add to wishlist
addToWishlist({
  productId: '123',
  name: 'iPhone 15',
  price: 150000,
  image: '/iphone.jpg',
  storeId: 'store-1',
  brand: 'Apple'
})

// Move from wishlist to cart
moveToCart('123', 2)
```

#### Cart Validation
```typescript
const { validateCart } = useCartStore()

const validation = validateCart()
if (!validation.isValid) {
  console.log('Cart validation errors:', validation.errors)
}
```

### Persistence and State Management

#### Storage Configuration
```typescript
{
  name: 'cart-storage',
  partialize: (state) => ({ 
    items: state.items,
    wishlist: state.wishlist.map(item => ({
      ...item,
      addedAt: item.addedAt instanceof Date ? item.addedAt.toISOString() : item.addedAt
    }))
  }),
  onRehydrateStorage: () => (state) => {
    if (state) {
      state.wishlist = state.wishlist.map(item => ({
        ...item,
        addedAt: new Date(item.addedAt)
      }))
    }
  }
}
```

### Benefits of Enhanced Cart Store

1. **Better Type Safety**: Comprehensive TypeScript interfaces
2. **Wishlist Support**: Full wishlist functionality with persistence
3. **Store-specific Operations**: Support for multi-store scenarios
4. **Validation**: Built-in cart validation with error reporting
5. **Discount Support**: Proper handling of discounts and original prices
6. **Quantity Limits**: Support for maximum quantity limits
7. **Stock Management**: Integration with stock availability
8. **Comprehensive Summary**: Detailed cart summary with all relevant information

### Integration with AI Designer

The enhanced cart store can be integrated with the AI designer to:
1. **Dynamic Product Cards**: AI-generated product cards can use cart store methods
2. **Personalized Recommendations**: Use wishlist data for AI recommendations
3. **Smart Cart Features**: AI can suggest cart optimizations based on user behavior
4. **Store-specific Customization**: AI designer can customize components based on cart/store data

## Future Enhancements

### AI Designer
1. **Component Templates**: Pre-built component templates
2. **Style Presets**: Reusable style configurations
3. **A/B Testing**: Test different AI-generated designs
4. **Performance Optimization**: Optimize generated code for performance

### Cart Store
1. **Real-time Sync**: Real-time cart synchronization across devices
2. **Advanced Analytics**: Cart and wishlist analytics
3. **Smart Recommendations**: AI-powered product recommendations
4. **Social Features**: Share wishlists and cart items
5. **Bulk Operations**: Bulk add/remove items
6. **Cart Expiration**: Automatic cart cleanup
7. **Gift Cards**: Support for gift card integration
8. **Loyalty Points**: Integration with loyalty programs
