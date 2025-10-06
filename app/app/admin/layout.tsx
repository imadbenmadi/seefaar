"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  LogOut,
  List,
  CreditCard,
  Truck,
  Menu,
  X,
  Smartphone,
  Settings,
  Sparkles,
  Gift,
  Receipt,
  Wallet,
  Shield,
} from "lucide-react"
import ProtectedRoute from "@/components/auth/ProtectedRoute"
import { useAuth } from "@/components/auth/AuthContext"

const getNavigation = (isStoreAdmin: boolean, isSuperAdmin: boolean = false) => {
  if (isSuperAdmin) {
    // Super Admin navigation - full system management
    return [
      { name: "لوحة التحكم الشاملة", href: "/admin/super-dashboard", icon: Shield },
      { name: "إدارة العروض", href: "/admin/offers", icon: Gift },
      { name: "إدارة الإيصالات", href: "/admin/receipts", icon: Receipt },
      { name: "إعدادات بريدي موب", href: "/admin/baridi-mob", icon: Wallet },
      { name: "المتاجر", href: "/admin/stores", icon: LayoutDashboard },
      { name: "المنتجات", href: "/admin/products", icon: Package },
      { name: "الطلبات", href: "/admin/orders", icon: ShoppingCart },
      { name: "الفئات", href: "/admin/categories", icon: List },
      { name: "المستخدمين", href: "/admin/users", icon: Users },
      { name: "الشحن", href: "/admin/shipping", icon: Truck },
      { name: "مصمم الذكاء", href: "/admin/ai-designer", icon: Sparkles },
      { name: "إعدادات النظام", href: "/admin/settings", icon: Settings },
    ]
  } else if (isStoreAdmin) {
    // Store admin navigation - simplified for store management
    return [
      { name: "لوحة التحكم", href: "/admin/dashboard", icon: LayoutDashboard },
      { name: "إدارة العروض", href: "/admin/offers", icon: Gift },
      { name: "إعدادات بريدي موب", href: "/admin/baridi-mob", icon: Wallet },
      { name: "المنتجات", href: "/admin/products", icon: Package },
      { name: "الطلبات", href: "/admin/orders", icon: ShoppingCart },
      { name: "الفئات", href: "/admin/categories", icon: List },
      { name: "المستخدمين", href: "/admin/users", icon: Users },
      { name: "الشحن", href: "/admin/shipping", icon: Truck },
      { name: "مصمم الذكاء", href: "/admin/ai-designer", icon: Sparkles },
      { name: "إعدادات المتجر", href: "/admin/settings", icon: Settings },
      { name: "اطلب تطبيقك الجوال ب بلاي ستور", href: "/admin/mobile-app", icon: Smartphone },
    ]
  } else {
    // Platform admin navigation - simplified platform management
    return [
      { name: "لوحة التحكم", href: "/admin", icon: LayoutDashboard },
      { name: "المنتجات", href: "/admin/products", icon: Package },
      { name: "الطلبات", href: "/admin/orders", icon: ShoppingCart },
      { name: "الشحن", href: "/admin/shipping", icon: Truck },
      { name: "الفئات", href: "/admin/categories", icon: List },
      { name: "المستخدمين", href: "/admin/users", icon: Users },
      { name: "مصمم الذكاء", href: "/admin/ai-designer", icon: Sparkles },
      { name: "اطلب تطبيقك الجوال ب بلاي ستور", href: "/admin/mobile-app", icon: Smartphone },
    ]
  }
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { logout, isStoreAdmin, currentStore, user } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  
  // Check if user is Super Admin
  const isSuperAdmin = user?.role === "SUPER_ADMIN"
  
  const navigation = getNavigation(isStoreAdmin, isSuperAdmin)

  const handleLogout = async () => {
    await logout()
  }

  return (
    <ProtectedRoute adminOnly={true}>
      <div className="min-h-screen bg-gray-50">
        {/* Mobile menu button */}
        <div className="lg:hidden fixed top-4 left-4 z-50">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="bg-white shadow-md"
          >
            {isSidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>

        {/* Sidebar */}
        <div className={`fixed top-0 left-0 h-full w-64 bg-white shadow-lg border-r border-gray-200 transform transition-transform duration-300 ease-in-out z-40 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
          <div className="p-4 border-b border-gray-200">
            <h1 className="text-xl font-bold text-gray-800">
              {isSuperAdmin ? "المدير الشامل" : 
               isStoreAdmin && currentStore ? `إدارة ${currentStore.name}` : "لوحة الإدارة"}
            </h1>
            {isSuperAdmin && (
              <p className="text-sm text-blue-600 mt-1">صلاحيات كاملة للنظام</p>
            )}
          </div>
          <nav className="mt-2 px-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center px-3 py-2.5 mx-1 my-1 rounded-lg text-sm font-medium transition-colors ${
                    isActive 
                      ? "bg-blue-50 text-blue-700 border border-blue-200" 
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <item.icon className="w-4 h-4 mr-3" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
          <div className="absolute bottom-0 w-full p-4 border-t border-gray-200">
            <Button
              variant="ghost"
              className="w-full flex items-center justify-start text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-3" />
              تسجيل الخروج
            </Button>
          </div>
        </div>

        {/* Overlay for mobile */}
        {isSidebarOpen && (
          <div 
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main content */}
        <div className="lg:ml-64 p-6 lg:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto pt-16 lg:pt-0">
            {children}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
} 