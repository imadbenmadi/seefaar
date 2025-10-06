"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PackageOpen, ArrowLeft, UserCheck } from "lucide-react"
import { format } from "date-fns"
import { translateOrderStatus, getOrderStatusColor } from "@/lib/utils"
import { useStore } from "@/components/providers/StoreContext"

interface OrderItem {
  id: string
  quantity: number
  price: number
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
  wilaya?: string
  shippingCost?: number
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

export default function OrderDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const orderId = params.id as string
  
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const { getStoreUrl } = useStore()

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/orders/${orderId}`)
        
        if (!response.ok) {
          if (response.status === 404) {
            setError("الطلب غير موجود")
          } else {
            setError("حدث خطأ أثناء جلب تفاصيل الطلب")
          }
          setLoading(false)
          return
        }
        
        const data = await response.json()
        setOrder(data)
      } catch (error) {
        console.error("Error fetching order details:", error)
        setError("حدث خطأ أثناء جلب تفاصيل الطلب")
      } finally {
        setLoading(false)
      }
    }

    if (orderId) {
      fetchOrderDetails()
    }
  }, [orderId])

  // Removed local getStatusColor function - using import from utils

  return (
    <div className="container mx-auto py-12">
      <div className="max-w-3xl mx-auto">
        <Button 
          variant="ghost" 
          className="mb-6" 
          onClick={() => router.push(getStoreUrl("/track-order"))}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          العودة إلى حالة طلباتي
        </Button>
        
        <h1 className="text-2xl font-bold mb-6">تفاصيل الطلب</h1>
        
        {loading ? (
          <div className="text-center py-12">جاري التحميل...</div>
        ) : error ? (
          <Card>
            <CardContent className="text-center py-12">
              <PackageOpen className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-medium mb-2">{error}</h3>
              <p className="text-gray-500 mb-4">لا يمكن عرض تفاصيل هذا الطلب</p>
              <Button asChild>
                <Link href={getStoreUrl("/track-order")}>العودة إلى حالة طلباتي</Link>
              </Button>
            </CardContent>
          </Card>
        ) : order ? (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>طلب #{order.id}</CardTitle>
                  <CardDescription>
                    {format(new Date(order.createdAt), "dd/MM/yyyy HH:mm")}
                  </CardDescription>
                </div>
                <Badge className={getOrderStatusColor(order.status)}>
                  {translateOrderStatus(order.status)}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium mb-3">عنوان الشحن</h3>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded">{order.shippingAddress}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium mb-3">المنتجات</h3>
                  <div className="space-y-4 border rounded-md p-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 pb-4 border-b last:border-0 last:pb-0">
                        <div className="h-16 w-16 rounded bg-gray-100 overflow-hidden">
                          <img 
                            src={item.product.image} 
                            alt={item.product.name} 
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{item.product.name}</p>
                          <p className="text-sm text-gray-500">
                            الكمية: {item.quantity}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{item.price} دج</p>
                          <p className="text-sm text-gray-500">
                            {item.price * item.quantity} دج
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="font-medium">الإجمالي:</span>
                  <span className="font-bold">{order.totalAmount} دج</span>
                </div>
                
                {/* Confirmateur Details */}
                {order.confirmedBy && (
                  <div className="border rounded-md p-4 bg-blue-50">
                    <div className="flex items-center gap-2 mb-2">
                      <UserCheck className="h-5 w-5 text-blue-500" />
                      <h3 className="font-medium">تم تأكيد حالة الطلب بواسطة</h3>
                    </div>
                    <div className="pl-7">
                      <p className="text-sm font-medium">{order.confirmedBy.name}</p>
                      <p className="text-xs text-gray-500">{order.confirmedBy.email}</p>
                      
                      {order.statusUpdateDescription && (
                        <div className="mt-2 p-2 bg-white rounded text-sm border border-blue-100">
                          <span className="font-medium text-blue-700">ملاحظة: </span>
                          {order.statusUpdateDescription}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  )
} 