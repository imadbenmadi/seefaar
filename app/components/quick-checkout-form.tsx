"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, CreditCard, Truck, MapPin, Building2, Home } from "lucide-react"
import { useAuth } from "@/components/auth/AuthContext"
import { useStore } from "@/components/providers/StoreContext"
import { toast } from "react-toastify"

interface ShippingZone {
  id: string
  name: string
  bureauActive: boolean
  domicileActive: boolean
  bureauPrice: number
  domicilePrice: number
  isActive: boolean
}

interface QuickCheckoutFormProps {
  product: {
    id: string
    name: string
    price: number
    image: string
  }
  quantity: number
  selectedOptions?: {
    storage?: string
    color?: string
  }
  onClose: () => void
}

export default function QuickCheckoutForm({ 
  product, 
  quantity, 
  selectedOptions,
  onClose 
}: QuickCheckoutFormProps) {
  const { user } = useAuth()
  const { store } = useStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loadingShipping, setLoadingShipping] = useState(true)
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([])
  const [selectedShippingZone, setSelectedShippingZone] = useState<ShippingZone | null>(null)
  const [selectedShippingType, setSelectedShippingType] = useState<'bureau' | 'domicile'>('domicile')
  
  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: "",
    commune: "",
    address: "",
    notes: "",
    paymentMethod: "cash_on_delivery"
  })

  // Fetch shipping zones
  const fetchShippingZones = async () => {
    if (!store) return
    setLoadingShipping(true)
    try {
      const response = await fetch(`/api/admin/shipping?storeId=${store.id}`)
      const data = await response.json()
      
      if (data.success && data.shippingZones) {
        const activeZones = data.shippingZones.filter((zone: ShippingZone) => zone.isActive)
        setShippingZones(activeZones)
      }
    } catch (error) {
      console.error("Error fetching shipping zones:", error)
      toast.error("خطأ في تحميل مناطق الشحن")
    } finally {
      setLoadingShipping(false)
    }
  }

  useEffect(() => {
    fetchShippingZones()
  }, [store])

  const handleShippingZoneChange = (zoneId: string) => {
    const zone = shippingZones.find(z => z.id === zoneId)
    setSelectedShippingZone(zone || null)
    
    if (zone) {
      // Set default shipping type based on what's available
      if (zone.domicileActive) {
        setSelectedShippingType('domicile')
      } else if (zone.bureauActive) {
        setSelectedShippingType('bureau')
      }
    }
  }

  const getAvailableDeliveryTypes = () => {
    if (!selectedShippingZone) return []
    
    const types = []
    if (selectedShippingZone.bureauActive) {
      types.push({ 
        value: 'bureau', 
        label: `التوصيل للمكتب - ${selectedShippingZone.bureauPrice.toLocaleString()} دج`,
        icon: '🏢'
      })
    }
    if (selectedShippingZone.domicileActive) {
      types.push({ 
        value: 'domicile', 
        label: `التوصيل للمنزل - ${selectedShippingZone.domicilePrice.toLocaleString()} دج`,
        icon: '🏠'
      })
    }
    return types
  }

  const shippingCost = selectedShippingZone 
    ? (selectedShippingType === 'bureau' ? selectedShippingZone.bureauPrice : selectedShippingZone.domicilePrice)
    : 0
  const totalPrice = (product.price * quantity) + shippingCost

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Validate form
      if (!formData.firstName || !formData.lastName || !formData.email || 
          !formData.phone || !selectedShippingZone || !formData.address) {
        toast.error("يرجى ملء جميع الحقول المطلوبة")
        return
      }

      const orderData = {
        items: [{
          productId: product.id,
          quantity,
          price: product.price,
          selectedOptions
        }],
        guestName: `${formData.firstName} ${formData.lastName}`,
        guestEmail: formData.email,
        guestPhone: formData.phone,
        shippingAddress: formData.address,
        wilaya: selectedShippingZone.name,
        shippingZoneId: selectedShippingZone.id,
        shippingCost: shippingCost,
        shippingType: selectedShippingType,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
        totalAmount: totalPrice
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      })

      if (!response.ok) {
        throw new Error("فشل في إنشاء الطلب")
      }

      const result = await response.json()
      
      toast.success("تم إنشاء طلبك بنجاح! سيتم الاتصال بك قريباً.")
      
      // Redirect to order confirmation
      setTimeout(() => {
        window.location.href = `/order-confirmation/${result.orderId}`
      }, 1500)

    } catch (error) {
      console.error("Error creating order:", error)
      toast.error("حدث خطأ في إنشاء الطلب. يرجى المحاولة مرة أخرى.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-8 px-4 overflow-y-auto">
      <Card className="w-full max-w-2xl my-8 bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              <CreditCard className="h-5 w-5 mr-2 text-green-600" />
              إتمام الطلب
            </CardTitle>
            <CardDescription>
              اطلب {product.name} الآن واحصل عليه خلال 24-48 ساعة
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent>
          {/* Order Summary */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="font-semibold mb-3">ملخص الطلب</h3>
            <div className="flex items-center gap-4">
              <img 
                src={product.image} 
                alt={product.name}
                className="w-16 h-16 object-cover rounded-md"
              />
              <div className="flex-1">
                <h4 className="font-medium">{product.name}</h4>
                <p className="text-sm text-gray-600">الكمية: {quantity}</p>
                {selectedOptions?.storage && (
                  <p className="text-sm text-gray-600">التخزين: {selectedOptions.storage}</p>
                )}
                {selectedOptions?.color && (
                  <p className="text-sm text-gray-600">اللون: {selectedOptions.color}</p>
                )}
              </div>
              <div className="text-right">
                <p className="font-bold text-lg">{totalPrice.toLocaleString()} دج</p>
                <p className="text-sm text-gray-500">شامل الشحن</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Customer Information */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center">
                <MapPin className="h-4 w-4 mr-2" />
                معلومات العميل
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">الاسم الأول *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">اسم العائلة *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">البريد الإلكتروني *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">رقم الهاتف *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="0xxx-xx-xx-xx"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center">
                <Truck className="h-4 w-4 mr-2" />
                عنوان الشحن
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="wilaya">الولاية *</Label>
                  {loadingShipping ? (
                    <div className="mt-2 h-10 border rounded-md flex items-center justify-center">
                      <span className="text-gray-500">جاري تحميل الولايات...</span>
                    </div>
                  ) : (
                    <Select value={selectedShippingZone?.id || ""} onValueChange={handleShippingZoneChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الولاية" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[200px] overflow-y-auto">
                        {shippingZones.map((zone) => (
                          <SelectItem key={zone.id} value={zone.id}>
                            {zone.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                
                {selectedShippingZone && getAvailableDeliveryTypes().length > 1 && (
                  <div>
                    <Label>نوع التوصيل *</Label>
                    <Select value={selectedShippingType} onValueChange={(value) => setSelectedShippingType(value as 'bureau' | 'domicile')}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر نوع التوصيل" />
                      </SelectTrigger>
                      <SelectContent>
                        {getAvailableDeliveryTypes().map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.icon} {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                
                <div>
                  <Label htmlFor="commune">البلدية</Label>
                  <Input
                    id="commune"
                    value={formData.commune}
                    onChange={(e) => setFormData({...formData, commune: e.target.value})}
                    placeholder="اختياري"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">العنوان التفصيلي *</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  placeholder="الحي، الشارع، رقم المنزل..."
                  required
                />
              </div>
            </div>

            {/* Payment Method */}

            {/*
            <div className="space-y-4">
              <h3 className="font-semibold">طريقة الدفع</h3>
              <Select value={formData.paymentMethod} onValueChange={(value) => setFormData({...formData, paymentMethod: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash_on_delivery">الدفع عند الاستلام</SelectItem>
                  <SelectItem value="bank_transfer">تحويل بنكي</SelectItem>
                  <SelectItem value="ccp">بريد الجزائر CCP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            */}
            {/* Notes */}
            <div>
              <Label htmlFor="notes">ملاحظات إضافية</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="أي ملاحظات خاصة بطلبك..."
              />
            </div>

            {/* Order Total */}
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span>المنتجات:</span>
                  <span>{(product.price * quantity).toLocaleString()} دج</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>الشحن:</span>
                  <span>{shippingCost > 0 ? `${shippingCost.toLocaleString()} دج` : "يرجى اختيار الولاية"}</span>
                </div>
                <div className="flex justify-between items-center text-lg font-bold border-t border-green-300 pt-2">
                  <span>المجموع الكلي:</span>
                  <span className="text-green-600">{totalPrice.toLocaleString()} دج</span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3"
              disabled={isSubmitting || !selectedShippingZone}
            >
              {isSubmitting ? "جاري إنشاء الطلب..." : "تأكيد الطلب"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
} 