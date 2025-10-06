"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Search, ShoppingCart, User, Menu, ChevronDown, LogOut, Settings, Store } from "lucide-react"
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
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import { cn, getStoreUrl } from "@/lib/utils"
import QuickCart from "@/components/quick-cart"
import { useAuth } from "@/components/auth/AuthContext"
import { useCartStore } from "@/store/cart-store"
import ComponentLoader from "@/components/ai/ComponentLoader"

interface Category {
  id: string
  name: string
  subcategories: { id: string; name: string }[]
}

interface StoreHeaderProps {
  categories: Category[]
  isScrolled: boolean
  store?: {
    id: string
    name: string
    subdomain: string
    primaryColor: string
    secondaryColor: string
    accentColor: string
    logo?: string
  }
}

export default function StoreHeader({ categories, isScrolled, store }: StoreHeaderProps) {
  const [showQuickCart, setShowQuickCart] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { user, logout, isStoreAdmin } = useAuth()
  const { items } = useCartStore()

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error("Error logging out:", error)
    }
  }

  // Dynamic styles based on store branding
  const headerStyles = store ? {
    '--primary-color': store.primaryColor,
    '--secondary-color': store.secondaryColor,
    '--accent-color': store.accentColor,
  } as React.CSSProperties : {}

  // User dropdown with store context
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
            
            {/* Store-specific options */}
            {isStoreAdmin && store && (
              <>
                                 <DropdownMenuItem asChild>
                   <Link href="/admin/dashboard" className="w-full">
                     <Settings className="mr-2 h-4 w-4" />
                     لوحة تحكم المتجر
                   </Link>
                 </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}



            {/* Platform admin access */}
            {user.role === "ADMIN" && !store && (
              <DropdownMenuItem asChild>
                <Link href="/admin" className="w-full">
                  إدارة المنصة
                </Link>
              </DropdownMenuItem>
            )}

            {user.role === "CLIENT" && (
              <DropdownMenuItem asChild>
                <Link href="/" className="w-full">
                  لوحة العميل
                </Link>
              </DropdownMenuItem>
            )}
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
               <Link 
                 href={store ? `/store/${store.subdomain}/admin/login` : "/login"} 
                 className="w-full"
               >
                 تسجيل الدخول
               </Link>
             </DropdownMenuItem>
             <DropdownMenuItem asChild>
               <Link 
                 href={store ? `/store/${store.subdomain}/admin/register` : "/auth/register"} 
                 className="w-full"
               >
                 إنشاء حساب
               </Link>
             </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <ComponentLoader
      componentName="header"
      fallbackComponent={
        <header
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-white transition-all",
        {
          "shadow-md": isScrolled,
        }
      )}
      style={headerStyles}
    >

      
      {/* Top Header */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            {store?.logo ? (
              <Image
                src={store.logo}
                alt={`${store.name} Logo`}
                width={40}
                height={40}
                className="h-8 w-8 object-contain"
              />
            ) : store ? (
              <div 
                className="w-8 h-8 rounded flex items-center justify-center"
                style={{ backgroundColor: store.primaryColor }}
              >
                <Store className="w-5 h-5 text-white" />
              </div>
            ) : (
              <Image
                src="/assets/logo.jpg"
                alt="Platform Logo"
                width={40}
                height={40}
                className="h-8 w-8"
              />
            )}
            <span className="text-xl font-bold px-2">
              {store?.name || "StoreBuilder"}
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
            {/* Cart */}
            <Sheet open={showQuickCart} onOpenChange={setShowQuickCart}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="h-5 w-5" />
                  {items.length > 0 && (
                    <Badge 
                      className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center"
                      style={{ backgroundColor: store?.primaryColor || '#7c3aed' }}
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

            {/* Mobile Menu */}
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <div className="flex flex-col space-y-4 mt-4">
                  {/* Mobile Search */}
                                     <div className="relative">
                     <Input
                       type="search"
                       placeholder="البحث عن المنتجات..."
                       className="w-full pl-10 pr-4"
                     />
                     <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                   </div>

                  {/* Mobile Navigation */}
                                     <nav className="flex flex-col space-y-2">
                     <Link href="/" className="text-lg font-medium p-2">
                       الرئيسية
                     </Link>
                     <Link href="/products" className="text-lg font-medium">
                       المنتجات
                     </Link>
                     <Link href="/categories" className="text-lg font-medium">
                       الفئات
                     </Link>
                     {store && (
                       <Link href="/about" className="text-lg font-medium">
                         حول المتجر
                       </Link>
                     )}
                     <Link href="/contact" className="text-lg font-medium">
                       اتصل بنا
                     </Link>
                   </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="hidden md:block border-t">
        <div className="container mx-auto px-4">
                     <div className="flex items-center space-x-8 py-3" dir="rtl">
             <Link 
               href="/" 
               className="text-sm font-medium hover:text-gray-600 transition-colors p-2"
             >
               الرئيسية
             </Link>
             <Link 
               href="/products" 
               className="text-sm font-medium hover:text-gray-600 transition-colors"
             >
               المنتجات
             </Link>
             
             {/* Categories Dropdown */}
             <DropdownMenu>
               <DropdownMenuTrigger asChild>
                 <Button variant="ghost" className="text-sm font-medium">
                   الفئات
                   <ChevronDown className="ml-1 h-4 w-4" />
                 </Button>
               </DropdownMenuTrigger>
               <DropdownMenuContent>
                 {categories.map((category) => (
                   <DropdownMenuItem key={category.id} asChild>
                     <Link href={`/category/${category.id}`}>
                       {category.name}
                     </Link>
                   </DropdownMenuItem>
                 ))}
               </DropdownMenuContent>
             </DropdownMenu>

             {store && (
               <>
                 <Link 
                   href="/deals" 
                   className="text-sm font-medium hover:text-gray-600 transition-colors"
                 >
                   العروض
                 </Link>
                 <Link 
                   href="/new-arrivals" 
                   className="text-sm font-medium hover:text-gray-600 transition-colors"
                 >
                   الوافدات الجديدة
                 </Link>
               </>
             )}
             
             <Link 
               href="/contact" 
               className="text-sm font-medium hover:text-gray-600 transition-colors"
             >
               اتصل بنا
             </Link>
           </div>
        </div>
      </nav>
     </header>
      }
    />
  )
} 