"use client"
// @ts-nocheck

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Search, ShoppingCart, User, Heart, Menu, ChevronDown, LogOut } from "lucide-react"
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
import { cn } from "@/lib/utils"
import QuickCart from "@/components/quick-cart"
import { useAuth } from "@/components/auth/AuthContext"
import { useCartStore } from "@/store/cart-store"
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
      dir="rtl"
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
                placeholder="البحث عن المنتجات..."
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
            </Button>*/}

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
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    تسجيل الخروج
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
              <Link href="/" className="text-gray-700 hover:text-green-600 p-2">
                الرئيسية
              </Link>
              <Link href={getStoreUrl("/products")} className="text-gray-700 hover:text-green-600">
                جميع المنتجات
              </Link>

              <Link href={getStoreUrl("/products")} className="text-gray-700 hover:text-green-600">
                وصل حديثاً
              </Link>

            </div>

            {/* Right Side Links */}
            <div className="hidden md:flex items-center space-x-4">
              <Link href={getStoreUrl("/track-order")} className="text-gray-700 hover:text-green-600">
                حالة طلباتي
              </Link>
              <Link href="/help" className="text-gray-700 hover:text-green-600">
              اتصل بنا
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
              <div className="flex flex-col space-y-4">
                <Link href="/" className="text-gray-700 hover:text-green-600 p-2">
                  الرئيسية
                </Link>
                <Link href={getStoreUrl("/products")} className="text-gray-700 hover:text-green-600">
                  جميع المنتجات
                </Link>

                <Link href={getStoreUrl("/products")} className="text-gray-700 hover:text-green-600">
                  وصل حديثاً
                </Link>

                <Link href={getStoreUrl("/track-order")} className="text-gray-700 hover:text-green-600">
                  حالة طلباتي
                </Link>
                <Link href="/help" className="text-gray-700 hover:text-green-600">
                اتصل بنا
                </Link>
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}
