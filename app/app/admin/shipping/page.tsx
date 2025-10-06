"use client"

import { useState, useEffect } from "react"
import { toast } from "react-toastify"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { formatCurrency } from "@/lib/utils"
import { Pencil, Trash2, PlusCircle, RefreshCw, Building2, Home } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { useAuth } from "@/components/auth/AuthContext"

interface ShippingZone {
  id: string
  name: string
  bureauPrice: number
  domicilePrice: number
  bureauActive: boolean
  domicileActive: boolean
  isActive: boolean
  createdAt?: Date
  updatedAt?: Date
}

// List of 58 Algerian wilayas
const algerianWilayas = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar",
  "Blida", "Bouira", "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Alger",
  "Djelfa", "Jijel", "Sétif", "Saïda", "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma",
  "Constantine", "Médéa", "Mostaganem", "M'Sila", "Mascara", "Ouargla", "Oran", "El Bayadh",
  "Illizi", "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued",
  "Khenchela", "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", "Ghardaïa",
  "Relizane", "El M'Ghair", "El Meniaa", "Ouled Djellal", "Bordj Badji Mokhtar", "Béni Abbès",
  "Timimoun", "Touggourt", "Djanet", "In Salah", "In Guezzam"
];

export default function ShippingPage() {
  const { currentStore, isStoreAdmin } = useAuth()
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingZone, setEditingZone] = useState<ShippingZone | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    bureauPrice: "400",
    domicilePrice: "500",
    bureauActive: true,
    domicileActive: true,
    isActive: true,
  })

  // Fetch shipping zones from API - this will be fixed on the API side
  const fetchShippingZones = async () => {
    setLoading(true)
    try {
      const url = isStoreAdmin && currentStore 
        ? `/api/admin/shipping?storeId=${currentStore.id}`
        : '/api/admin/shipping'
      const response = await fetch(url)
      const data = await response.json()
      
      console.log('Raw API response:', data) // Debug log
      
      if (data.success) {
        // Transform the data to ensure we have the correct fields
        const transformedZones = data.shippingZones.map((zone: any) => ({
          id: zone.id,
          name: zone.name,
          bureauPrice: zone.bureauPrice || zone.price || 400,
          domicilePrice: zone.domicilePrice || zone.price || 500,
          bureauActive: zone.bureauActive !== undefined ? zone.bureauActive : true,
          domicileActive: zone.domicileActive !== undefined ? zone.domicileActive : true,
          isActive: zone.isActive,
          createdAt: zone.createdAt,
          updatedAt: zone.updatedAt
        }))
        
        console.log('Transformed zones:', transformedZones) // Debug log
        setShippingZones(transformedZones)
      } else {
        toast.error(data.message || "فشل في تحميل مناطق الشحن")
      }
    } catch (error) {
      console.error("Error fetching shipping zones:", error)
      toast.error("فشل في تحميل مناطق الشحن")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchShippingZones()
  }, [])

  const handleAddEdit = async () => {
    if (!formData.name || !formData.bureauPrice || !formData.domicilePrice) {
      toast.error("يرجى ملء جميع الحقول المطلوبة")
      return
    }

    try {
      const url = '/api/admin/shipping'
      const method = editingZone ? 'PUT' : 'POST'
      const body = editingZone 
        ? { ...formData, id: editingZone.id }
        : { ...formData, storeId: currentStore?.id }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      const data = await response.json()
      
      if (data.success) {
        toast.success(editingZone ? "تم تحديث المنطقة بنجاح" : "تم إنشاء المنطقة بنجاح")
        setIsDialogOpen(false)
        setEditingZone(null)
        setFormData({
          name: "",
          bureauPrice: "400",
          domicilePrice: "500",
          bureauActive: true,
          domicileActive: true,
          isActive: true,
        })
        fetchShippingZones()
      } else {
        toast.error(data.message || "فشل في حفظ المنطقة")
      }
    } catch (error) {
      console.error("Error saving zone:", error)
      toast.error("فشل في حفظ المنطقة")
    }
  }

  const handleEdit = (zone: ShippingZone) => {
    setEditingZone(zone)
    setFormData({
      name: zone.name,
      bureauPrice: zone.bureauPrice.toString(),
      domicilePrice: zone.domicilePrice.toString(),
      bureauActive: zone.bureauActive,
      domicileActive: zone.domicileActive,
      isActive: zone.isActive,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("هل أنت متأكد من حذف منطقة الشحن هذه؟")) {
      try {
        const response = await fetch(`/api/admin/shipping?id=${id}`, {
          method: 'DELETE',
        })

        const data = await response.json()
        
        if (data.success) {
          toast.success("تم حذف المنطقة بنجاح")
          fetchShippingZones()
        } else {
          toast.error(data.message || "فشل في حذف المنطقة")
        }
      } catch (error) {
        console.error("Error deleting shipping zone:", error)
        toast.error("فشل في حذف منطقة الشحن")
      }
    }
  }

  const handleToggleActive = async (id: string, field: 'isActive' | 'bureauActive' | 'domicileActive', currentStatus: boolean) => {
    try {
      const updateData = { id, [field]: !currentStatus }
      
      const response = await fetch('/api/admin/shipping', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      })

      const data = await response.json()
      
      if (data.success) {
        toast.success("تم تحديث الحالة بنجاح")
        fetchShippingZones()
      } else {
        toast.error(data.message || "فشل في تحديث الحالة")
      }
    } catch (error) {
      console.error("Error updating status:", error)
      toast.error("فشل في تحديث الحالة")
    }
  }

  const initializeWilayas = async () => {
    const confirmed = confirm(
      "سيتم إنشاء جميع الولايات الجزائرية الـ 58 مع الشحن بالمكتب (400 دج) والشحن بالمنزل (500 دج). سيتم تحديث أي ولايات موجودة. هل تريد المتابعة؟"
    )
    
    if (!confirmed) return
    
    setLoading(true)
    try {
      const response = await fetch('/api/admin/shipping/initialize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          wilayas: algerianWilayas,
          bureauPrice: 400,
          domicilePrice: 500,
          bureauActive: true,
          domicileActive: true
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        toast.success("تم إنشاء جميع الولايات الـ 58 بنجاح مع الشحن بالمكتب والمنزل")
        fetchShippingZones()
      } else {
        toast.error(data.message || "فشل في إنشاء الولايات")
      }
    } catch (error) {
      console.error("Error initializing wilayas:", error)
      toast.error("فشل في إنشاء الولايات")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">مناطق الشحن</h1>
        <div className="flex gap-2">
          {/* Initialize 58 Wilayas 
          <Button variant="outline" onClick={initializeWilayas} disabled={loading}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Initialize 58 Wilayas
          </Button>
          */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingZone(null)}>
                <PlusCircle className="h-4 w-4 mr-2" />
                إضافة منطقة شحن
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingZone ? "تعديل منطقة شحن" : "إضافة منطقة شحن"}
                </DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">اسم المنطقة *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="مثال: الجزائر"
                    required
                  />
                </div>
                
                <div className="grid gap-4">
                  <div className="flex items-center space-x-2 p-3 border rounded-lg">
                    <Building2 className="h-5 w-5 text-blue-600" />
                    <div className="flex-1">
                      <Label className="text-sm font-medium">الشحن بالمكتب</Label>
                      <div className="flex items-center space-x-2 mt-2">
                        <Input
                          type="number"
                          value={formData.bureauPrice}
                          onChange={e => setFormData({ ...formData, bureauPrice: e.target.value })}
                          placeholder="400"
                          className="w-24"
                        />
                        <span className="text-sm text-gray-500">DA</span>
                        <Switch
                          checked={formData.bureauActive}
                          onCheckedChange={(checked) => setFormData({ ...formData, bureauActive: checked })}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 p-3 border rounded-lg">
                    <Home className="h-5 w-5 text-green-600" />
                    <div className="flex-1">
                      <Label className="text-sm font-medium">الشحن بالمنزل</Label>
                      <div className="flex items-center space-x-2 mt-2">
                        <Input
                          type="number"
                          value={formData.domicilePrice}
                          onChange={e => setFormData({ ...formData, domicilePrice: e.target.value })}
                          placeholder="500"
                          className="w-24"
                        />
                        <span className="text-sm text-gray-500">DA</span>
                        <Switch
                          checked={formData.domicileActive}
                          onCheckedChange={(checked) => setFormData({ ...formData, domicileActive: checked })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  />
                  <Label htmlFor="isActive">المنطقة مفعلة</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button onClick={handleAddEdit}>
                  {editingZone ? "تحديث" : "إضافة"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>اسم المنطقة</TableHead>
              <TableHead>الشحن بالمكتب</TableHead>
              <TableHead>الشحن بالمنزل</TableHead>
              <TableHead>حالة المنطقة</TableHead>
              <TableHead className="text-right">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shippingZones.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10">
                   لا توجد مناطق شحن. اضغط على "إنشاء 58 مناطق شحن" لإنشائها تلقائيا.
                </TableCell>
              </TableRow>
            ) : (
              shippingZones.map(zone => (
                <TableRow key={zone.id}>
                  <TableCell className="font-medium">{zone.name}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Building2 className="h-4 w-4 text-blue-600" />
                      <span className={zone.bureauActive ? "text-green-600" : "text-gray-400"}>
                        {formatCurrency(zone.bureauPrice)}
                      </span>
                      <Switch
                        checked={zone.bureauActive}
                        onCheckedChange={() => handleToggleActive(zone.id, 'bureauActive', zone.bureauActive)}
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Home className="h-4 w-4 text-green-600" />
                      <span className={zone.domicileActive ? "text-green-600" : "text-gray-400"}>
                        {formatCurrency(zone.domicilePrice)}
                      </span>
                      <Switch
                        checked={zone.domicileActive}
                        onCheckedChange={() => handleToggleActive(zone.id, 'domicileActive', zone.domicileActive)}
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={zone.isActive}
                        onCheckedChange={() => handleToggleActive(zone.id, 'isActive', zone.isActive)}
                      />
                      <span>{zone.isActive ? "مفعلة" : "معطلة"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(zone)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(zone.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
    </div>
  )
} 