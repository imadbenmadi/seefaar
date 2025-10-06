"use client"

import { useState, useEffect } from "react"
import { usePathname, useParams } from "next/navigation"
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
  Settings,
  Eye,
  Store,
  Smartphone
} from "lucide-react"
import ProtectedRoute from "@/components/auth/ProtectedRoute"
import { useAuth } from "@/components/auth/AuthContext"

interface StoreData {
  id: string
  name: string
  subdomain: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
}

const getStoreNavigation = (subdomain: string) => [
  { name: "Dashboard", href: ` /admin/dashboard`, icon: LayoutDashboard },
  { name: "Products", href: ` /admin/products`, icon: Package },
  { name: "Orders", href: ` /admin/orders`, icon: ShoppingCart },
  { name: "Categories", href: ` /admin/categories`, icon: List },
  { name: "Customers", href: ` /admin/customers`, icon: Users },
  { name: "Settings", href: ` /admin/settings`, icon: Settings },
  { name: "Mobile App", href: ` /admin/mobile-app`, icon: Smartphone },
]

export default function StoreAdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const params = useParams()
  const { logout, user } = useAuth()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [store, setStore] = useState<StoreData | null>(null)
  const [storeLoading, setStoreLoading] = useState(true)
  
  const subdomain = params.subdomain as string
  const navigation = getStoreNavigation(subdomain)

  useEffect(() => {
    const checkStore = async () => {
      try {
        const response = await fetch(`/api/stores/check/${subdomain}`)
        if (response.ok) {
          const storeData = await response.json()
          setStore(storeData.store)
        }
      } catch (error) {
        console.error('Error checking store:', error)
      } finally {
        setStoreLoading(false)
      }
    }

    if (subdomain) {
      checkStore()
    }
  }, [subdomain])

  const handleLogout = async () => {
    await logout()
  }

  const handleViewStore = () => {
    if (store) {
      window.open(`/store/${store.subdomain}`, '_blank')
    }
  }

  if (storeLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading store...</p>
        </div>
      </div>
    )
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
        <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
          <div className="flex flex-col h-full">
            {/* Store Header */}
            <div className="p-6 border-b">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: store?.primaryColor || '#7c3aed' }}
                >
                  <Store className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-gray-900">{store?.name || 'Store'}</h1>
                  <p className="text-sm text-gray-600">Admin Panel</p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4">
              <div className="space-y-2">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-green-100 text-green-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                      onClick={() => setIsSidebarOpen(false)}
                    >
                      <item.icon className="mr-3 h-4 w-4" />
                      {item.name}
                    </Link>
                  )
                })}
              </div>
            </nav>

            {/* Footer */}
            <div className="p-4 border-t">
              <div className="space-y-2">
                <Button
                  variant="outline"
                  onClick={handleViewStore}
                  className="w-full justify-start"
                >
                  <Eye className="mr-2 h-4 w-4" />
                  View Store
                </Button>
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="w-full justify-start"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
              <div className="mt-4 text-xs text-gray-500">
                <p>Logged in as:</p>
                <p className="font-medium">{user?.email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="lg:ml-64">
          {/* Mobile overlay */}
          {isSidebarOpen && (
            <div 
              className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}
          
          {/* Page content */}
          <main className="min-h-screen">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
} 