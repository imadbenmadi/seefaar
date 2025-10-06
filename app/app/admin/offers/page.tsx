"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, Gift, Calendar, Percent, Eye, EyeOff } from "lucide-react"
import { useAuth } from "@/components/auth/AuthContext"
import { toast } from "react-hot-toast"

interface Offer {
  id: string
  title: string
  description: string
  image?: string
  discount: number
  validFrom: string
  validUntil: string
  isActive: boolean
  createdAt: string
  store: {
    id: string
    name: string
    subdomain: string
  }
}

interface OfferFormData {
  title: string
  description: string
  image: string
  discount: string
  validFrom: string
  validUntil: string
  storeId: string
}

export default function OffersPage() {
  const { user, currentStore } = useAuth()
  const [offers, setOffers] = useState<Offer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null)
  const [formData, setFormData] = useState<OfferFormData>({
    title: "",
    description: "",
    image: "",
    discount: "",
    validFrom: "",
    validUntil: "",
    storeId: ""
  })

  const isSuperAdmin = user?.role === "SUPER_ADMIN"

  useEffect(() => {
    fetchOffers()
  }, [currentStore])

  useEffect(() => {
    if (currentStore) {
      setFormData(prev => ({ ...prev, storeId: currentStore.id }))
    }
  }, [currentStore])

  const fetchOffers = async () => {
    try {
      const params = new URLSearchParams()
      if (currentStore && !isSuperAdmin) {
        params.append('storeId', currentStore.id)
      }
      
      const response = await fetch(`/api/admin/offers?${params}`)
      if (response.ok) {
        const data = await response.json()
        setOffers(data)
      } else {
        toast.error("فشل في جلب العروض")
      }
    } catch (error) {
      console.error("Error fetching offers:", error)
      toast.error("حدث خطأ أثناء جلب العروض")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateOffer = async () => {
    try {
      if (!formData.title || !formData.description || !formData.discount || !formData.validFrom || !formData.validUntil) {
        toast.error("يرجى ملء جميع الحقول المطلوبة")
        return
      }

      if (new Date(formData.validFrom) >= new Date(formData.validUntil)) {
        toast.error("تاريخ البداية يجب أن يكون قبل تاريخ النهاية")
        return
      }

      const response = await fetch('/api/admin/offers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        toast.success("تم إنشاء العرض بنجاح")
        setIsCreateDialogOpen(false)
        setFormData({
          title: "",
          description: "",
          image: "",
          discount: "",
          validFrom: "",
          validUntil: "",
          storeId: currentStore?.id || ""
        })
        fetchOffers()
      } else {
        const error = await response.json()
        toast.error(error.error || "فشل في إنشاء العرض")
      }
    } catch (error) {
      console.error("Error creating offer:", error)
      toast.error("حدث خطأ أثناء إنشاء العرض")
    }
  }

  const handleEditOffer = async () => {
    try {
      if (!editingOffer) return

      const response = await fetch(`/api/admin/offers/${editingOffer.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          isActive: editingOffer.isActive
        }),
      })

      if (response.ok) {
        toast.success("تم تحديث العرض بنجاح")
        setIsEditDialogOpen(false)
        setEditingOffer(null)
        fetchOffers()
      } else {
        const error = await response.json()
        toast.error(error.error || "فشل في تحديث العرض")
      }
    } catch (error) {
      console.error("Error updating offer:", error)
      toast.error("حدث خطأ أثناء تحديث العرض")
    }
  }

  const handleToggleStatus = async (offerId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/admin/offers/${offerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive }),
      })

      if (response.ok) {
        toast.success(`تم ${isActive ? 'تفعيل' : 'إيقاف'} العرض`)
        fetchOffers()
      } else {
        toast.error("فشل في تحديث حالة العرض")
      }
    } catch (error) {
      console.error("Error toggling offer status:", error)
      toast.error("حدث خطأ أثناء تحديث حالة العرض")
    }
  }

  const handleDeleteOffer = async (offerId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا العرض؟")) {
      return
    }

    try {
      const response = await fetch(`/api/admin/offers/${offerId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success("تم حذف العرض بنجاح")
        fetchOffers()
      } else {
        toast.error("فشل في حذف العرض")
      }
    } catch (error) {
      console.error("Error deleting offer:", error)
      toast.error("حدث خطأ أثناء حذف العرض")
    }
  }

  const openEditDialog = (offer: Offer) => {
    setEditingOffer(offer)
    setFormData({
      title: offer.title,
      description: offer.description,
      image: offer.image || "",
      discount: offer.discount.toString(),
      validFrom: new Date(offer.validFrom).toISOString().split('T')[0],
      validUntil: new Date(offer.validUntil).toISOString().split('T')[0],
      storeId: offer.store.id
    })
    setIsEditDialogOpen(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA')
  }

  const isOfferValid = (validFrom: string, validUntil: string) => {
    const now = new Date()
    const from = new Date(validFrom)
    const until = new Date(validUntil)
    return now >= from && now <= until
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري تحميل العروض...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Gift className="h-8 w-8 text-blue-600" />
            إدارة العروض
          </h1>
          <p className="text-gray-600 mt-2">
            إنشاء وإدارة العروض الترويجية للمتجر
          </p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              إضافة عرض جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>إنشاء عرض جديد</DialogTitle>
              <DialogDescription>
                أضف عرض ترويجي جديد للمتجر
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">عنوان العرض *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="أدخل عنوان العرض"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">وصف العرض *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="أدخل وصف العرض"
                  rows={3}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="discount">نسبة الخصم (%) *</Label>
                <Input
                  id="discount"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.discount}
                  onChange={(e) => setFormData(prev => ({ ...prev, discount: e.target.value }))}
                  placeholder="أدخل نسبة الخصم"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="image">رابط الصورة</Label>
                <Input
                  id="image"
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                  placeholder="أدخل رابط صورة العرض (اختياري)"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="validFrom">تاريخ البداية *</Label>
                  <Input
                    id="validFrom"
                    type="date"
                    value={formData.validFrom}
                    onChange={(e) => setFormData(prev => ({ ...prev, validFrom: e.target.value }))}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="validUntil">تاريخ النهاية *</Label>
                  <Input
                    id="validUntil"
                    type="date"
                    value={formData.validUntil}
                    onChange={(e) => setFormData(prev => ({ ...prev, validUntil: e.target.value }))}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" onClick={handleCreateOffer}>
                إنشاء العرض
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Offers Statistics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي العروض</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{offers.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">العروض النشطة</CardTitle>
            <Eye className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {offers.filter(offer => offer.isActive && isOfferValid(offer.validFrom, offer.validUntil)).length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">العروض المنتهية</CardTitle>
            <Calendar className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {offers.filter(offer => new Date(offer.validUntil) < new Date()).length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">معدل الخصم</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {offers.length > 0 ? Math.round(offers.reduce((sum, offer) => sum + offer.discount, 0) / offers.length) : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Offers Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة العروض</CardTitle>
          <CardDescription>
            جميع العروض الترويجية المتاحة
          </CardDescription>
        </CardHeader>
        <CardContent>
          {offers.length === 0 ? (
            <div className="text-center py-8">
              <Gift className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">لا توجد عروض</h3>
              <p className="mt-1 text-sm text-gray-500">ابدأ بإنشاء عرض ترويجي جديد</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>العنوان</TableHead>
                  <TableHead>نسبة الخصم</TableHead>
                  <TableHead>تاريخ البداية</TableHead>
                  <TableHead>تاريخ النهاية</TableHead>
                  <TableHead>الحالة</TableHead>
                  {isSuperAdmin && <TableHead>المتجر</TableHead>}
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {offers.map((offer) => (
                  <TableRow key={offer.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{offer.title}</div>
                        <div className="text-sm text-gray-500 line-clamp-1">{offer.description}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {offer.discount}%
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(offer.validFrom)}</TableCell>
                    <TableCell>{formatDate(offer.validUntil)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {offer.isActive && isOfferValid(offer.validFrom, offer.validUntil) ? (
                          <Badge className="bg-green-100 text-green-800">نشط</Badge>
                        ) : offer.isActive && new Date(offer.validUntil) < new Date() ? (
                          <Badge variant="destructive">منتهي</Badge>
                        ) : offer.isActive && new Date(offer.validFrom) > new Date() ? (
                          <Badge className="bg-blue-100 text-blue-800">قريباً</Badge>
                        ) : (
                          <Badge variant="secondary">معطل</Badge>
                        )}
                      </div>
                    </TableCell>
                    {isSuperAdmin && (
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">{offer.store.name}</div>
                          <div className="text-gray-500">{offer.store.subdomain}</div>
                        </div>
                      </TableCell>
                    )}
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleStatus(offer.id, !offer.isActive)}
                        >
                          {offer.isActive ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(offer)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteOffer(offer.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>تعديل العرض</DialogTitle>
            <DialogDescription>
              تحديث بيانات العرض الترويجي
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-title">عنوان العرض *</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="أدخل عنوان العرض"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">وصف العرض *</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="أدخل وصف العرض"
                rows={3}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-discount">نسبة الخصم (%) *</Label>
              <Input
                id="edit-discount"
                type="number"
                min="1"
                max="100"
                value={formData.discount}
                onChange={(e) => setFormData(prev => ({ ...prev, discount: e.target.value }))}
                placeholder="أدخل نسبة الخصم"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-image">رابط الصورة</Label>
              <Input
                id="edit-image"
                type="url"
                value={formData.image}
                onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                placeholder="أدخل رابط صورة العرض (اختياري)"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-validFrom">تاريخ البداية *</Label>
                <Input
                  id="edit-validFrom"
                  type="date"
                  value={formData.validFrom}
                  onChange={(e) => setFormData(prev => ({ ...prev, validFrom: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-validUntil">تاريخ النهاية *</Label>
                <Input
                  id="edit-validUntil"
                  type="date"
                  value={formData.validUntil}
                  onChange={(e) => setFormData(prev => ({ ...prev, validUntil: e.target.value }))}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" onClick={handleEditOffer}>
              تحديث العرض
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
