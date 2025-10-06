"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Home, Search, ShoppingCart, User, Menu, Heart, Package, Coins } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useCartStore } from "@/store/cart-store"
import { useAuth } from "@/components/auth/AuthContext"
import { cn } from "@/lib/utils"
import { usePathname } from "next/navigation"
import { useStore } from "@/components/providers/StoreContext"

interface MobileFloatingNavProps {
  cartItemCount: number
}

export default function MobileFloatingNav({ cartItemCount }: MobileFloatingNavProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [hasMounted, setHasMounted] = useState(false)
  const { items } = useCartStore()
  const { user } = useAuth()
  const [wishlistCount] = useState(0) // This would come from a wishlist store

  // Only show on mobile devices
  const [isMobile, setIsMobile] = useState(false)

  const pathname = usePathname()
  const { getStoreUrl } = useStore()

  useEffect(() => {
    setHasMounted(true)
    
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    if (hasMounted && isMobile) {
      // Show the floating nav after a short delay to allow the page to load
      const timer = setTimeout(() => {
        setIsVisible(true)
      }, 1000)

      return () => clearTimeout(timer)
    }
  }, [hasMounted, isMobile])

  // Don't render during SSR or before hydration
  if (!hasMounted || !isMobile || !isVisible) {
    return null
  }

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/track-order", label: "Track Order", icon: Package },
  ]

  const utilityItems = [
    { href: "/search", label: "Search", icon: Search },
    { href: getStoreUrl("/cart"), label: "Cart", icon: ShoppingCart, count: cartItemCount },
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: "/account", label: "Account", icon: User },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50 md:hidden">
      <div className="flex items-center justify-around px-1 py-2">
        
        {/* Home */}
        <Link 
          href="/" 
          className="flex flex-col items-center justify-center min-w-0 flex-1 px-1"
        >
          <div className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <Home className="h-5 w-5 text-gray-600" />
          </div>
          <span className="text-xs text-gray-600 mt-1">صفحة رئيسية</span>
        </Link>

        {/* Search */}
        <Link 
          href={getStoreUrl("/products")} 
          className="flex flex-col items-center justify-center min-w-0 flex-1 px-1"
        >
          <div className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <Search className="h-5 w-5 text-gray-600" />
          </div>
          <span className="text-xs text-gray-600 mt-1">البحث</span>
        </Link>

        {/* Order Status - Essential for all users */}
        <Link 
          href={getStoreUrl("/track-order")} 
          className="flex flex-col items-center justify-center min-w-0 flex-1 px-1"
        >
          <div className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <Package className="h-5 w-5 text-gray-600" />
          </div>
          <span className="text-xs text-gray-600 mt-1">حالة طلباتي</span>
        </Link>

        {/* Cart */}
        <Link 
          href={getStoreUrl("/cart")} 
          className="flex flex-col items-center justify-center min-w-0 flex-1 px-1 relative"
        >
          <div className="p-2 rounded-full hover:bg-gray-100 transition-colors relative">
            <ShoppingCart className="h-5 w-5 text-gray-600" />
            {items.length > 0 && (
              <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center bg-green-500 text-white text-xs">
                {items.length}
              </Badge>
            )}
          </div>
          <span className="text-xs text-gray-600 mt-1">السلة</span>
        </Link>

        {/* Profile or Login */}
        <Link 
          href={user ? "/profile" : "/login"} 
          className="flex flex-col items-center justify-center min-w-0 flex-1 px-1"
        >
          <div className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <User className={cn(
              "h-5 w-5",
              user ? "text-green-600" : "text-gray-600"
            )} />
          </div>
          <span className={cn(
            "text-xs mt-1",
            user ? "text-green-600" : "text-gray-600"
          )}>
            {user ? "الحساب" : "دخول"}
          </span>
        </Link>

      </div>
      
      {/* Affiliate Mode Indicator for Mobile 
      {user && user.isAffiliate && (
        <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white text-center py-1 text-xs">
          🎯 وضع التسويق بالعمولة نشط
        </div>
      )}*/}
    </div>
  )
} 