"use client"

import React, { useState, useEffect } from "react"
import { useAuth } from "@/components/auth/AuthContext"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Store,
  Users,
  Package,
  ShoppingCart,
  Coins,
  Eye,
  Settings,
  Globe,
  Plus,
  Edit,
  Palette,
  ExternalLink,
  BarChart3,
  CreditCard,
  Truck,
  List,
  Phone
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { getStoreUrl, getStoreDisplayUrl } from "@/lib/utils"

interface DashboardStats {
  totalProducts: number
  totalOrders: number
  totalCustomers: number
  totalRevenue: number
}

export default function StoreDashboard() {
  const { user, currentStore, isStoreAdmin } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const storeParam = searchParams.get('store')

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }

    if (!isStoreAdmin && user.role !== 'ADMIN') {
      router.push('/')
      return
    }

    if (currentStore || storeParam) {
      fetchDashboardData()
    }
  }, [user, currentStore, storeParam])

  const fetchDashboardData = async () => {
    setIsLoading(true)
    try {
      const storeId = currentStore?.id || storeParam
      const response = await fetch(`/api/admin/dashboard?storeId=${storeId}`)
      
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

  const handleViewStore = () => {
    if (currentStore) {
      window.open(getStoreUrl(currentStore.subdomain), '_blank')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!currentStore && !storeParam) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <Store className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Store Found</h1>
          <p className="text-gray-600 mb-6">
            You don't have access to any store or the store doesn't exist.
          </p>
          <Button onClick={() => router.push('/create-store')}>
            Create a Store
          </Button>
        </div>
      </div>
    )
  }

  const store = currentStore || { 
    name: 'Your Store', 
    subdomain: storeParam || '',
    primaryColor: '#7c3aed',
    secondaryColor: '#a855f7',
    accentColor: '#ec4899',
    description: '',

    
  }

  // Quick access links for store management
  const quickLinks = [
    {
      title: "Products",
      description: "إدارة منتجات المتجر",
      icon: Package,
      href: "/admin/products",
      color: "bg-blue-500"
    },
    {
      title: "Orders",
      description: "عرض ومعالجة الطلبات",
      icon: ShoppingCart,
      href: "/admin/orders",
      color: "bg-green-500"
    },
    {
      title: "Categories",
      description: "تنظيم المنتجات",
      icon: List,
      href: "/admin/categories",
      color: "bg-green-500"
    },
    {
      title: "Users",
      description: "إدارة العملاء",
      icon: Users,
      href: "/admin/users",
      color: "bg-orange-500"
    },
    {
      title: "Payments",
      description: "إعدادات الدفع",
      icon: CreditCard,
      href: "/admin/payments",
      color: "bg-pink-500"
    },
    {
      title: "Shipping",
      description: "إعدادات الشحن",
      icon: Truck,
      href: "/admin/shipping",
      color: "bg-indigo-500"
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: store.primaryColor }}
              >
                <Store className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{store.name}</h1>
                <p className="text-sm text-gray-600 flex items-center">
                  <Globe className="w-4 h-4 mr-1" />
                  {getStoreDisplayUrl(store.subdomain)}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleViewStore}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                عرض المتجر
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Store Details Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="w-5 h-5 mr-2" />
              معلومات المتجر
            </CardTitle>
            <CardDescription>
              معلومات من إعدادات المتجر
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-500">اسم المتجر</p>
                <p className="text-lg font-semibold">{store.name}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-500">الموقع الإلكتروني
                  
                </p>
                <p className="text-lg font-semibold text-blue-600">{store.subdomain}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-500">الألوان</p>
                <div className="flex space-x-2">
                  <div 
                    className="w-6 h-6 rounded-full border-2 border-gray-200" 
                    style={{ backgroundColor: store.primaryColor }}
                    title="اللون الرئيسي"
                  />
                  <div 
                    className="w-6 h-6 rounded-full border-2 border-gray-200" 
                    style={{ backgroundColor: store.secondaryColor }}
                    title="اللون الثانوي"
                  />
                  <div 
                    className="w-6 h-6 rounded-full border-2 border-gray-200" 
                    style={{ backgroundColor: store.accentColor }}
                    title="اللون الأساسي"
                  />
                </div>
              </div>

            </div>

          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">المنتجات</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalProducts || 0}</div>
              <p className="text-xs text-muted-foreground">
                إجمالي المنتجات
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الطلبات</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalOrders || 0}</div>
              <p className="text-xs text-muted-foreground">
                إجمالي الطلبات
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">العملاء</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalCustomers || 0}</div>
              <p className="text-xs text-muted-foreground">
                عدد العملاء المسجلين
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الإيرادات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalRevenue || 0} <Coins className="w-4 h-4 mr-1" /></div>
              <p className="text-xs text-muted-foreground">
                إجمالي الإيرادات
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Access Links */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              اختر المهمة
            </CardTitle>
            <CardDescription>
              الوصول السريع لإدارة المتجر
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {quickLinks.map((link) => (
                <Button
                  key={link.title}
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-start space-y-2 hover:bg-gray-50"
                  onClick={() => router.push(link.href)}
                >
                  <div className="flex items-center space-x-3 w-full">
                    <div className={`w-10 h-10 rounded-lg ${link.color} flex items-center justify-center`}>
                      <link.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">{link.title}</p>
                      <p className="text-sm text-gray-500">{link.description}</p>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

