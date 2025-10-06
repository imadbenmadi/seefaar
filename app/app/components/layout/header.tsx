"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Search, ShoppingCart, User, Menu, ChevronDown, LogOut, Coins } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
  import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import QuickCart from "@/components/quick-cart"
import { useAuth } from "@/components/auth/AuthContext"
import { useCartStore } from "@/store/cart-store"
import { usePathname } from 'next/navigation'
import { useStore } from "@/components/providers/StoreContext"

interface Category {
  id: string
  name: string
  subcategories: { id: string; name: string }[]
}

interface HeaderProps {
  categories: Category[]
  isScrolled: boolean
}

export default function Header({ categories, isScrolled }: HeaderProps) {
  const [showQuickCart, setShowQuickCart] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const { items } = useCartStore()
  const [wishlistCount] = useState(0)
  const { getStoreUrl } = useStore()

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error("Error logging out:", error)
    }
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-white transition-all",
        {
          "shadow-md": isScrolled,
        }
      )}
    >
      {/* Top Header */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <Image
              src="/assets/logo.jpg"
              alt="AB Shop Logo"
              width={40}
              height={40}
              className="h-8 w-8"
            />
            <span className="text-xl font-bold px-2">AB Shop</span>
          </Link>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Input
                type="search"
                placeholder="Search products..."
                className="w-full pl-10 pr-4"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            {/* Wishlist 
            <Button variant="ghost" size="icon" className="relative">
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center">
                  {wishlistCount}
                </Badge>
              )}
            </Button>
*/}
            <Sheet open={showQuickCart} onOpenChange={setShowQuickCart}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="h-5 w-5" />
                  {items.length > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center">
                      {items.length}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <QuickCart onClose={() => setShowQuickCart(false)} />
              </SheetContent>
            </Sheet>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/orders">
                      My Orders
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link href="/account">
                      Account Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="ghost" size="icon" asChild>
                <Link href="/login">
                  <User className="h-5 w-5" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="border-t">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Categories Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center px-4 py-2 text-white bg-green-500 rounded-md hover:bg-green-600">
                <Menu className="w-5 h-5 mr-2" />
                <span>جميع الفئات</span>
                <ChevronDown className="w-4 h-4 ml-2" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {categories.map((category) => (
                  <DropdownMenuItem key={category.id}>
                    <Link href={`/category/${category.id}`} className="w-full">
                      {category.name}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Main Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <Link href="/" className="text-gray-700 hover:text-green-600">
                Home
              </Link>
              <Link href={getStoreUrl("/products")} className="text-gray-700 hover:text-green-600">
                All Products
              </Link>

              <Link href={getStoreUrl("/deals")} className="text-gray-700 hover:text-green-600">
                Deals
              </Link>
              <Link href={getStoreUrl("/products")} className="text-gray-700 hover:text-green-600">
                New Arrivals
              </Link>
              <Link href="/contact" className="text-gray-700 hover:text-green-600">
                Contact
              </Link>
            </div>

            {/* Right Side Links */}
            <div className="hidden md:flex items-center space-x-4">
              <Link href={getStoreUrl("/track-order")} className="text-gray-700 hover:text-green-600">
                Track Order
              </Link>

              <Link href="/help" className="text-gray-700 hover:text-green-600">
                Help
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden py-4">
              {/* Mobile Menu Items */}
              <div className="space-y-2">
                <Link
                  href="/"
                  className="block px-4 py-2 hover:bg-gray-100"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Home
                </Link>
                <Link
                  href={getStoreUrl("/products")}
                  className="block px-4 py-2 hover:bg-gray-100"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  All Products
                </Link>
                <Link
                  href={getStoreUrl("/track-order")}
                  className="block px-4 py-2 hover:bg-gray-100"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Track Order
                </Link>
                
                {/* Affiliate Toggle for Mobile - Hidden as requested */}
                
                {user && user.isAffiliate && (
                  <Link
                    href="/commissions"
                    className="block px-4 py-2 hover:bg-gray-100"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    My Commissions
                  </Link>
                )}
                
                {user && !user.isAffiliate && (
                  <Link
                    href="/become-affiliate"
                    className="block px-4 py-2 hover:bg-gray-100 text-green-600"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Become Affiliate
                  </Link>
                )}
                
                <Link
                  href="/help"
                  className="block px-4 py-2 hover:bg-gray-100"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Help
                </Link>
                
                {/* Categories in Mobile Menu */}
                <div className="border-t border-gray-200 mt-2 pt-2">
                  <div className="px-4 py-2 font-medium">Categories</div>
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/category/${category.id}`}
                      className="block px-6 py-2 hover:bg-gray-100"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  )
} 