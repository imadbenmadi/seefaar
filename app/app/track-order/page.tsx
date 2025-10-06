"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { SearchIcon, PackageOpen, UserCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { translateOrderStatus, translateCommissionStatus, getOrderStatusColor, getCommissionStatusColor } from "@/lib/utils"

interface OrderItem {
  id: string
  quantity: number
  price: number
  commission: number
  commissionPercentage: number
  commissionStatus: string
  product: {
    id: string
    name: string
    price: number
    image: string
  }
}

interface Order {
  id: string
  status: string
  totalAmount: number
  shippingAddress: string
  createdAt: string
  statusUpdateDescription?: string
  confirmedBy?: {
    id: string
    name: string
    email: string
    role: string
  }
  items: OrderItem[]
}

export default function TrackOrderPage() {
  const router = useRouter()
  const [orderId, setOrderId] = useState("")
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isAffiliate, setIsAffiliate] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const checkLoginStatus = async () => {
      try {
        const response = await fetch("/api/orders")
        if (response.ok) {
          const data = await response.json()
          console.log("Orders data:", data)
          setOrders(data)
          setIsLoggedIn(true)
          
          // We're setting isAffiliate to true by default for now
          setIsAffiliate(true)
          
          // Optional: still try to get real user data
          try {
            const userResponse = await fetch("/api/user")
            if (userResponse.ok) {
              const userData = await userResponse.json()
              console.log("User data:", userData)
              setIsAffiliate(true) // Force to true for debugging
            }
          } catch (err) {
            console.error("Error fetching user data:", err)
            // Still keeping isAffiliate true even if this fails
          }
        } else {
          setIsLoggedIn(false)
        }
      } catch (error) {
        console.error("Error checking login status:", error)
        setIsLoggedIn(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkLoginStatus()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (orderId.trim()) {
      router.push(`/order/${orderId}`)
    }
  }

  // Remove local functions as we're using the imported ones from utils

  return (
    <div className="container mx-auto py-12">
      <h1 className="text-3xl font-bold mb-6 text-center">حالة طلباتي</h1>
      
      {isLoading ? (
        <div className="text-center">جاري التحميل...</div>
      ) : isLoggedIn ? (
        <>
          {orders.length > 0 ? (
            <div className="space-y-6">
              {orders.map((order) => (
                <Card key={order.id} className="overflow-hidden">
                  <CardHeader className="bg-gray-50">
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="text-lg">طلب #{order.id.substring(0, 8)}</CardTitle>
                        <CardDescription>
                          {format(new Date(order.createdAt), "dd/MM/yyyy")}
                        </CardDescription>
                      </div>
                      <Badge className={getOrderStatusColor(order.status)}>
                        {translateOrderStatus(order.status)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    {/* Confirmateur Details */}
                    {order.confirmedBy && (
                      <div className="mb-6 p-4 border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <UserCheck className="h-5 w-5 text-blue-500" />
                          <h3 className="font-semibold">تم تأكيد حالة الطلب بواسطة</h3>
                        </div>
                        <div className="pl-5">
                          <p className="text-sm font-medium">{order.confirmedBy.name}</p>
                          <p className="text-xs text-gray-500">{order.confirmedBy.email}</p>
                          
                          {order.statusUpdateDescription && (
                            <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                              <span className="font-medium">ملاحظة: </span>
                              {order.statusUpdateDescription}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {/* Order Items */}
                    <div className="space-y-4">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded bg-gray-100 overflow-hidden">
                            <img 
                              src={item.product.image} 
                              alt={item.product.name} 
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{item.product.name}</p>
                            <p className="text-xs text-gray-500">
                              الكمية: {item.quantity} × {item.price} دج
                            </p>
                            <div className="mt-1">
                              <p className="text-xs">
                                العمولة: {item.commission || 0} دج 
                                <Badge 
                                  className={`ml-2 text-xs ${getCommissionStatusColor(item.commissionStatus || 'PENDING')}`}
                                >
                                  {translateCommissionStatus(item.commissionStatus || 'PENDING')}
                                </Badge>
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-6 text-center">
                      <Button asChild>
                        <Link href={`/order/${order.id}`}>
                          عرض تفاصيل الطلب
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <PackageOpen className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-medium mb-2">لا توجد طلبات</h3>
                <p className="text-gray-500 mb-4">لم تقم بإجراء أي طلبات بعد</p>
                <Button asChild>
                  <Link href="/products">تصفح المنتجات</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>حالة طلباتي</CardTitle>
            <CardDescription>أدخل رقم الطلب للتحقق من حالة طلبك أو قم بتسجيل الدخول</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="order-id">رقم الطلب</Label>
                <Input
                  id="order-id"
                  placeholder="أدخل رقم الطلب الخاص بك"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                <SearchIcon className="mr-2 h-4 w-4" />
                متابعة الطلب
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex justify-center">
            <p className="text-sm text-gray-500">
              لا تعرف رقم طلبك؟{" "}
              <Link href="/login" className="text-primary underline">
                سجل دخول
              </Link>{" "}
              لعرض جميع طلباتك
            </p>
          </CardFooter>
        </Card>
      )}
    </div>
  )
} 