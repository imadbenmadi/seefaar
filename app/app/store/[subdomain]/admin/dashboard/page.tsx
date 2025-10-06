"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/components/auth/AuthContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Package, 
  ShoppingCart, 
  Users, 
  Coins, 
  TrendingUp, 
  Eye,
  Settings,
  Plus,
  Smartphone
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface DashboardStats {
  totalProducts: number
  totalOrders: number
  totalRevenue: number
  totalCustomers: number
  recentOrders: Array<{
    id: string
    orderNumber: string
    customerName: string
    total: number
    status: string
    createdAt: string
  }>
}

interface StoreData {
  id: string
  name: string
  subdomain: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
}

export default function StoreAdminDashboard() {
  const { user, isStoreAdmin } = useAuth()
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [store, setStore] = useState<StoreData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [storeLoading, setStoreLoading] = useState(true)
  const [phone, setPhone] = useState("")
  const [sending, setSending] = useState(false)
  
  const subdomain = params.subdomain as string

  useEffect(() => {
    // Check if store exists and user has access
    const checkStoreAndAccess = async () => {
      try {
        const response = await fetch(`/api/stores/check/${subdomain}`)
        if (response.ok) {
          const storeData = await response.json()
          setStore(storeData.store)
          
          // Check if user has access to this store
          if (user && user.storeId !== storeData.store.id) {
            toast({
              title: "Access Denied",
              description: "You don't have access to this store.",
              variant: "destructive",
            })
            router.push('/admin/dashboard')
            return
          }
        } else {
          router.push('/store-not-found')
        }
      } catch (error) {
        console.error('Error checking store:', error)
        router.push('/store-not-found')
      } finally {
        setStoreLoading(false)
      }
    }

    if (subdomain) {
      checkStoreAndAccess()
    }
  }, [subdomain, user, router, toast])

  useEffect(() => {
    if (!user) {
      router.push(` /admin/login`)
      return
    }

    if (!isStoreAdmin || user.role !== 'ADMIN') {
      router.push(`/store/${subdomain}`)
      return
    }

    if (store && user.storeId === store.id) {
      fetchDashboardData()
    }
  }, [user, store, isStoreAdmin, subdomain, router])

  const fetchDashboardData = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/dashboard?storeId=${store?.id}`)
      
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        throw new Error('Failed to fetch dashboard data')
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      toast({
        title: "Error",
        description: "Failed to load dashboard data.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const sendMobileAppRequest = async () => {
    if (!phone || phone.trim().length < 6) {
      toast({ title: "خطأ", description: "من فضلك أدخل رقم هاتف صحيح", variant: "destructive" })
      return
    }
    setSending(true)
    try {
      const res = await fetch("/api/admin/mobile-app-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      })
      if (res.ok) {
        toast({ title: "تم الإرسال", description: "سيقوم المشرف العام بالتواصل معك قريبًا" })
        setPhone("")
      } else {
        const data = await res.json().catch(() => ({ message: "فشل الإرسال" }))
        toast({ title: "فشل الإرسال", description: data.message || "حدث خطأ", variant: "destructive" })
      }
    } catch (e) {
      toast({ title: "خطأ", description: "حدث خطأ أثناء الإرسال", variant: "destructive" })
    } finally {
      setSending(false)
    }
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

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Store Not Found</h1>
          <p className="text-gray-600">The store you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{store.name} Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.email}</p>
            </div>
            <div className="flex space-x-4">
              <Button
                variant="outline"
                onClick={handleViewStore}
                className="flex items-center space-x-2"
              >
                <Eye className="w-4 h-4" />
                <span>View Store</span>
              </Button>
              <Button
                asChild
                style={{ backgroundColor: store.primaryColor }}
                className="text-white"
              >
                <Link href={` /admin/products`}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalProducts || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalOrders || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <Coins className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalRevenue || 0} <Coins className="w-4 h-4 mr-1" /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalCustomers || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Manage your store efficiently</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button asChild className="w-full" variant="outline">
                <Link href={` /admin/products`}>
                  <Package className="w-4 h-4 mr-2" />
                  Manage Products
                </Link>
              </Button>
              <Button asChild className="w-full" variant="outline">
                <Link href={` /admin/orders`}>
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  View Orders
                </Link>
              </Button>
              <Button asChild className="w-full" variant="outline">
                <Link href={` /admin/customers`}>
                  <Users className="w-4 h-4 mr-2" />
                  Manage Customers
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Store Settings</CardTitle>
              <CardDescription>Configure your store</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button asChild className="w-full" variant="outline">
                <Link href={` /admin/settings`}>
                  <Settings className="w-4 h-4 mr-2" />
                  Store Settings
                </Link>
              </Button>
              <Button asChild className="w-full" variant="outline">
                <Link href={` /admin/categories`}>
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Categories
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>اطلب تطبيقك الجوال</CardTitle>
              <CardDescription>ادخل رقم هاتفك وسيتم الاتصال بك لنشره على بلاي ستور</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-gray-600">بلاي ستور</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="رقم الهاتف"
                    className="flex-1 border rounded-md px-3 py-2 text-sm"
                  />
                  <Button onClick={sendMobileAppRequest} disabled={sending}>
                    {sending ? "جارٍ الإرسال..." : "إرسال"}
                  </Button>
                </div>
                <p className="text-xs text-gray-500">سنقوم بالاتصال بك لإكمال نشر تطبيق متجرك على بلاي ستور.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
} 