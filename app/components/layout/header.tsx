"use client"
// @ts-nocheck

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Search, ShoppingCart, User, Menu, ChevronDown, LogOut, Coins } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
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
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import QuickCart from "@/components/quick-cart"
import { useAuth } from "@/components/auth/AuthContext"
import { useCartStore } from "@/store/cart-store"

interface Category {
  id: string
  name: string
  subcategories: { id: string; name: string }[]
}

interface Store {
  id: string
  name: string
  subdomain: string
  logo?: string | null
  primaryColor: string
  secondaryColor: string
  accentColor: string
}

interface HeaderProps {
  categories: Category[]
  isScrolled: boolean
  store?: Store
}

export default function Header({ categories, isScrolled, store }: HeaderProps) {
  const [showQuickCart, setShowQuickCart] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const { items } = useCartStore()
  const [wishlistCount] = useState(0)

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error("Error logging out:", error)
    }
  }

  // User dropdown with affiliate toggle
  const userDropdown = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <User className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {user && (
          <>
            <DropdownMenuLabel>
              {user.firstName ? `${user.firstName} ${user.lastName || ''}` : user.email}
            </DropdownMenuLabel>
            
            <DropdownMenuSeparator />
            
            {user && (user.role === "ADMIN") && (
              <DropdownMenuItem asChild>
                <Link href="/admin" className="w-full">
                  لوحة التحكم
                </Link>
              </DropdownMenuItem>
            )}

            {user && (user.role === "CLIENT") && (
              <DropdownMenuItem asChild>
                <Link href="/client" className="w-full">
                  لوحة التحكم
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
          </>
        )}
        
        {user ? (
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            تسجيل الخروج
          </DropdownMenuItem>
        ) : (
          <>
            <DropdownMenuItem asChild>
              <Link href="/login" className="w-full">
                تسجيل الدخول
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/auth/register" className="w-full">
                إنشاء حساب
              </Link>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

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
          <Link href={store ? `/store/${store.subdomain}` : "/"} className="flex items-center space-x-2">
            {store?.logo ? (
              <Image
                src={store.logo}
                alt={`${store.name} Logo`}
                width={40}
                height={40}
                className="h-8 w-8"
              />
            ) : (
              <Image
                src="/placeholder-logo.svg"
                alt={store?.name || "Store Logo"}
                width={40}
                height={40}
                className="h-8 w-8"
              />
            )}
            <span className="text-xl font-bold px-2" style={{ color: store?.primaryColor }}>
              {store?.name || "AB Shop"}
            </span>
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
            <Sheet open={showQuickCart} onOpenChange={setShowQuickCart}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="h-5 w-5" />
                  {items.length > 0 && (
                    <Badge 
                      className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center"
                      style={{ backgroundColor: store?.accentColor }}
                    >
                      {items.length}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <QuickCart onClose={() => setShowQuickCart(false)} />
              </SheetContent>
            </Sheet>

            {userDropdown}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="border-t">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Categories Menu */}
            <div className="relative group">
              <Button
                variant="ghost"
                className="flex items-center space-x-1"
                style={{ color: store?.primaryColor }}
              >
                <Menu className="h-5 w-5" />
                <span>جميع الفئات</span>
                <ChevronDown className="h-4 w-4" />
              </Button>
              
              <div className="absolute top-full right-0 w-64 bg-white border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="py-2">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/category/${category.id}`}
                      className="block px-4 py-2 hover:bg-gray-100"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <Link
                href={store ? `/store/${store.subdomain}` : "/"}
                className="text-gray-700 hover:text-gray-900 p-2"
                style={{ color: store?.secondaryColor }}
              >
                الرئيسية
              </Link>
              <Link
                href="/products"
                className="text-gray-700 hover:text-gray-900"
                style={{ color: store?.secondaryColor }}
              >
                جميع المنتجات
              </Link>
              <Link
                href="/contact"
                className="text-gray-700 hover:text-gray-900"
                style={{ color: store?.secondaryColor }}
              >
                اتصل بنا
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
