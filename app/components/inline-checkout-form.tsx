"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CreditCard, Truck, MapPin, ShoppingCart, Percent, Coins } from "lucide-react"
import { useAuth } from "@/components/auth/AuthContext"
import { useStore, useStoreTheme } from "@/components/providers/StoreContext"
import { toast } from "react-toastify"

interface InlineCheckoutFormProps {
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
}

interface ShippingZone {
  id: string
  name: string
  bureauActive: boolean
  domicileActive: boolean
  bureauPrice: number
  domicilePrice: number
  isActive: boolean
}

export default function InlineCheckoutForm({ 
  product, 
  quantity, 
  selectedOptions
}: InlineCheckoutFormProps) {
  const { user } = useAuth()
  const { store } = useStore()
  const { primaryColor, secondaryColor, accentColor } = useStoreTheme()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([])
  const [selectedShippingZone, setSelectedShippingZone] = useState<ShippingZone | null>(null)
  const [selectedShippingType, setSelectedShippingType] = useState<'bureau' | 'domicile'>('domicile')
  const [loadingShipping, setLoadingShipping] = useState(true)
  const [formData, setFormData] = useState({
    fullName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : "",
    phone: "",
    wilaya: "",
    commune: "",
    address: "",
    notes: "",
    paymentMethod: "cash_on_delivery"
  })

  // Fetch shipping zones
  useEffect(() => {
    const fetchShippingZones = async () => {
      if (!store) return
      try {
        setLoadingShipping(true)
        const response = await fetch(`/api/admin/shipping?storeId=${store.id}`)
        const data = await response.json()
        
        if (data.success && data.shippingZones) {
          // Filter only active shipping zones that have at least one delivery type active
          const activeZones = data.shippingZones.filter((zone: ShippingZone) => 
            zone.isActive && (zone.bureauActive || zone.domicileActive)
          )
          setShippingZones(activeZones)
        } else {
          console.error("Failed to fetch shipping zones:", data.message)
        }
      } catch (error) {
        console.error("Error fetching shipping zones:", error)
      } finally {
        setLoadingShipping(false)
      }
    }
    
    fetchShippingZones()
  }, [store])

  const subtotal = product.price * quantity
  const shippingCost = selectedShippingZone 
    ? (selectedShippingType === 'bureau' ? selectedShippingZone.bureauPrice : selectedShippingZone.domicilePrice)
    : 0
  const totalPrice = subtotal + shippingCost


  const handleShippingZoneChange = (zoneId: string) => {
    const zone = shippingZones.find(z => z.id === zoneId) || null
    setSelectedShippingZone(zone)
    
    if (zone) {
      setFormData(prev => ({
        ...prev,
        wilaya: zone.name
      }))
      
      // Auto-select available delivery type
      if (!zone.domicileActive && zone.bureauActive) {
        setSelectedShippingType('bureau')
      } else if (zone.domicileActive && !zone.bureauActive) {
        setSelectedShippingType('domicile')
      } else {
        setSelectedShippingType('domicile') // Default to domicile if both are active
      }
    }
  }

  const getAvailableDeliveryTypes = () => {
    if (!selectedShippingZone) return []
    
    const types = []
    if (selectedShippingZone.bureauActive) {
      types.push({ 
        value: 'bureau', 
        label: `Bureau - ${selectedShippingZone.bureauPrice.toLocaleString()} دج`,
        icon: '🏢'
      })
    }
    if (selectedShippingZone.domicileActive) {
      types.push({ 
        value: 'domicile', 
        label: `Domicile - ${selectedShippingZone.domicilePrice.toLocaleString()} دج`,
        icon: '🏠'
      })
    }
    return types
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Validate form
      if (!formData.fullName || !formData.phone || !formData.wilaya) {
        toast.error("يرجى ملء جميع الحقول المطلوبة")
        setIsSubmitting(false)
        return
      }

      if (!selectedShippingZone) {
        toast.error("يرجى اختيار ولاية التوصيل")
        setIsSubmitting(false)
        return
      }

      // Format shipping address as a string
      const shippingAddressString = [
        formData.address,
        formData.commune ? `البلدية: ${formData.commune}` : '',
        `الولاية: ${formData.wilaya}`
      ].filter(Boolean).join(', ')

      // Handle name splitting for backend
      const nameParts = formData.fullName.trim().split(/\s+/)
      const firstName = nameParts.shift() || ''
      const lastName = nameParts.join(' ') || firstName

      // Handle email for backend (not shown in form)
      const email = user?.email || `${formData.phone.replace(/\s/g, '')}@guest.order`

      const orderData = {
        items: [{
          productId: product.id,
          quantity,
          price: product.price,
          selectedOptions
        }],
        customerInfo: {
          firstName: formData.fullName,
          lastName: lastName,
          email: "",
          phone: formData.phone,
        },
        shippingAddress: shippingAddressString,
        wilaya: formData.wilaya,
        shippingZoneId: selectedShippingZone.id,
        shippingCost: shippingCost,
        shippingType: selectedShippingType,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
        totalAmount: totalPrice,
        guestName: `${formData.fullName}`,
        guestEmail: "",
        guestPhone: formData.phone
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
        window.location.href = `/track-order`
      }, 1500)

    } catch (error) {
      console.error("Error creating order:", error)
      toast.error("حدث خطأ في إنشاء الطلب. يرجى المحاولة مرة أخرى.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div id="checkout-form" className="bg-white border-t border-gray-200">
      <div className="container mx-auto px-4 py-8">
        
        <Card className="max-w-4xl mx-auto">
          
          <CardContent className="p-4 md:p-6">

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Customer Information */}
              <div className="space-y-6">
                <h3 className="font-bold text-xl flex items-center border-b pb-2">
                  <MapPin className="h-5 w-5 mr-2 text-blue-600" />
                  معلومات العميل
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="fullName" className="text-base font-medium">الاسم الكامل *</Label>
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      className="mt-2 h-12"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-base font-medium">رقم الهاتف *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="mt-2 h-12"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Information */}
              <div className="space-y-6">
                <h3 className="font-bold text-xl flex items-center border-b pb-2">
                  <Truck className="h-5 w-5 mr-2 text-blue-600" />
                  معلومات الشحن
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="wilaya" className="text-base font-medium">الولاية *</Label>
                    <Select onValueChange={handleShippingZoneChange} value={selectedShippingZone?.id}>
                      <SelectTrigger className="mt-2 h-12">
                        <SelectValue placeholder={loadingShipping ? "جاري التحميل..." : "اختر ولايتك"} />
                      </SelectTrigger>
                      <SelectContent>
                        {shippingZones.map(zone => (
                          <SelectItem key={zone.id} value={zone.id}>
                            {zone.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {selectedShippingZone && (
                    <div>
                      <Label htmlFor="shippingType" className="text-base font-medium">نوع التوصيل</Label>
                      <Select 
                        onValueChange={(value) => setSelectedShippingType(value as 'bureau' | 'domicile')}
                        value={selectedShippingType}
                      >
                        <SelectTrigger className="mt-2 h-12">
                          <SelectValue placeholder="اختر نوع التوصيل" />
                        </SelectTrigger>
                        <SelectContent>
                          {getAvailableDeliveryTypes().map(type => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div>
                    <Label htmlFor="commune" className="text-base font-medium">البلدية</Label>
                    <Input
                      id="commune"
                      value={formData.commune}
                      onChange={(e) => setFormData({...formData, commune: e.target.value})}
                      className="mt-2 h-12"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="address" className="text-base font-medium">العنوان الكامل</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      className="mt-2 h-12"
                      placeholder="مثال: حي 5 جويلية، بجانب المسجد"
                    />
                  </div>
                </div>
              </div>

              {/* Order Summary & Payment */}
              <div className="space-y-6">
                <h3 className="font-bold text-xl flex items-center border-b pb-2">
                  <ShoppingCart className="h-5 w-5 mr-2 text-blue-600" />
                  ملخص الطلب
                </h3>

                <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <div className="flex justify-between items-center text-lg">
                    <span>{product.name} (x{quantity})</span>
                    <span className="font-semibold">{subtotal.toLocaleString()} دج</span>
                  </div>
                  <div className="flex justify-between items-center text-lg">
                    <span>تكلفة الشحن</span>
                    <span className="font-semibold">{shippingCost.toLocaleString()} دج</span>
                  </div>
                  <hr/>
                  <div className="flex justify-between items-center text-2xl font-bold" style={{color: primaryColor}}>
                    <span>المجموع</span>
                    <span>{totalPrice.toLocaleString()} دج</span>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-lg font-medium mb-2">طريقة الدفع</h4>
                  <div className="border rounded-md p-4 flex items-center justify-between">
                    <span>الدفع عند الاستلام</span>
                    <Coins className="h-6 w-6 text-gray-500"/>
                  </div>
                </div>

              </div>

              {/* Notes */}
              <div>
                <Label htmlFor="notes" className="text-base font-medium">ملاحظات إضافية</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="mt-2"
                  rows={3}
                  placeholder="أي تفاصيل إضافية حول طلبك"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full text-lg font-bold py-6"
                disabled={isSubmitting}
                style={{ backgroundColor: primaryColor }}
              >
                {isSubmitting ? "جاري تأكيد الطلب..." : "تأكيد الطلب"}
              </Button>
            </form>

          </CardContent>
        </Card>
      </div>
    </div>
  )
} 