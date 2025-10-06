import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { useCartStore } from "@/store/cart-store"
import { useStore } from "@/components/providers/StoreContext"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface CartItemForApi {
  productId: string;
  quantity: number;
  price: number;
}

interface ShippingZone {
  id: string;
  name: string;
  bureauActive: boolean;
  domicileActive: boolean;
  bureauPrice: number;
  domicilePrice: number;
  isActive: boolean;
}

interface GuestCheckoutFormProps {
  items: CartItemForApi[];
  totalAmount: number;

}

export default function GuestCheckoutForm({ items, totalAmount }: GuestCheckoutFormProps) {
  const router = useRouter()
  const { store } = useStore()
  const { toast } = useToast()
  const { clearCart } = useCartStore()
  const [isLoading, setIsLoading] = useState(false)
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([])
  const [selectedZone, setSelectedZone] = useState<ShippingZone | null>(null)
  const [selectedShippingType, setSelectedShippingType] = useState<'bureau' | 'domicile'>('domicile')
  const [loadingZones, setLoadingZones] = useState(true)
  const [totalCommission, setTotalCommission] = useState<number>(0)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    wilaya: "",
  })

  // Fetch shipping zones
  useEffect(() => {
    const fetchShippingZones = async () => {
      if (!store) return
      try {
        const response = await fetch(`/api/admin/shipping?storeId=${store.id}`)
        const data = await response.json()
        
        if (data.success) {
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
        setLoadingZones(false)
      }
    }
    
    fetchShippingZones()
  }, [store])

  // Fetch product commission info
  useEffect(() => {
    const fetchProductsCommission = async () => {
      try {
        // Only fetch commissions data if there are items
        if (items.length === 0) return;
        
        // Create a map of product IDs to quantities
        const productQuantities = new Map(
          items.map(item => [item.productId, item.quantity])
        );
        
        // Fetch all product details in one request
        const productIds = items.map(item => item.productId);
        const response = await fetch(`/api/products?ids=${productIds.join(',')}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch product commission data');
        }
        
        const data = await response.json();
        
        if (data.products && Array.isArray(data.products)) {
          // Calculate total commission
          let commission = 0;
          data.products.forEach((product: any) => {
            const quantity = productQuantities.get(product.id) || 0;
      
          });
          
          setTotalCommission(commission);
        }
      } catch (error) {
        console.error("Error fetching product commission data:", error);
      }
    };
    
    fetchProductsCommission();
  }, [items]);

  // Calculate total commission
  useEffect(() => {
    const commission = items.reduce((total, item) => {
      return total
    }, 0)
    setTotalCommission(commission)
  }, [items])

  const handleShippingZoneChange = (zoneId: string) => {
    const zone = shippingZones.find(z => z.id === zoneId) || null
    setSelectedZone(zone)
    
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
    if (!selectedZone) return []
    
    const types = []
    if (selectedZone.bureauActive) {
      types.push({ 
        value: 'bureau', 
        label: `مكتب - ${selectedZone.bureauPrice.toLocaleString()} دج`,
        icon: '🏢'
      })
    }
    if (selectedZone.domicileActive) {
      types.push({ 
        value: 'domicile', 
        label: `منزل - ${selectedZone.domicilePrice.toLocaleString()} دج`,
        icon: '🏠'
      })
    }
    return types
  }

  const shippingCost = selectedZone 
    ? (selectedShippingType === 'bureau' ? selectedZone.bureauPrice : selectedZone.domicilePrice)
    : 0
  const finalAmount = totalAmount + shippingCost

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedZone) {
      toast({
        title: "يرجى اختيار ولاية",
        description: "يجب اختيار ولايتك للشحن",
        variant: "destructive",
      })
      return
    }
    
    setIsLoading(true)

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items,
          guestName: formData.name,
          guestEmail: formData.email,
          guestPhone: formData.phone,
          shippingAddress: formData.address,
          wilaya: formData.wilaya,
          shippingZoneId: selectedZone.id,
          shippingCost: shippingCost,
          shippingType: selectedShippingType,
          totalAmount: finalAmount, // Include shipping in total
  
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to create order")
      }

      // Clear the cart after successful order placement
      clearCart()

      toast({
        title: "تم تأكيد الطلب بنجاح",
        description: "شكراً لك على الشراء!",
      })

      // Redirect to order confirmation page
      router.push("/order-confirmation")
    } catch (error) {
      console.error("Error creating order:", error)
      toast({
        title: "خطأ",
        description: "فشل في تأكيد الطلب. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" dir="rtl">
      <div className="space-y-4">
        <div>
          <Label htmlFor="name">الاسم الكامل</Label>
          <Input
            id="name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="email">البريد الإلكتروني</Label>
          <Input
            id="email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="phone">رقم الهاتف</Label>
          <Input
            id="phone"
            type="tel"
            required
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
        
        <div>
          <Label htmlFor="wilaya">الولاية</Label>
          <Select 
            value={selectedZone?.id || ""}
            onValueChange={handleShippingZoneChange}
            disabled={loadingZones}
          >
            <SelectTrigger id="wilaya">
              <SelectValue placeholder={loadingZones ? "جاري تحميل الولايات..." : "اختر ولايتك"} />
            </SelectTrigger>
            <SelectContent>
              {shippingZones.map((zone) => (
                <SelectItem key={zone.id} value={zone.id}>
                  {zone.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedZone && getAvailableDeliveryTypes().length > 1 && (
          <div>
            <Label>نوع التوصيل</Label>
            <Select 
              value={selectedShippingType} 
              onValueChange={(value) => setSelectedShippingType(value as 'bureau' | 'domicile')}
            >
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
          <Label htmlFor="address">العنوان التفصيلي</Label>
          <Textarea
            id="address"
            required
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
        </div>
      </div>

      <div className="pt-4 border-t">
        <div className="space-y-2 mb-4">
          <div className="flex justify-between">
            <span>المجموع الفرعي:</span>
            <span>{totalAmount.toLocaleString()} دج</span>
          </div>
          <div className="flex justify-between">
            <span>الشحن:</span>
            <span>{shippingCost.toLocaleString()} دج</span>
          </div>
          {totalCommission > 0 && (
            <div className="flex justify-between text-green-600">
              <span>العمولة:</span>
              <span>{totalCommission.toLocaleString()} دج</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-medium">
            <span>المجموع:</span>
            <span>{finalAmount.toLocaleString()} دج</span>
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={isLoading || !selectedZone}>
          {isLoading ? "جاري المعالجة..." : "إتمام الطلب"}
        </Button>
      </div>
    </form>
  )
} 