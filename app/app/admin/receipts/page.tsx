"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Receipt, Check, X, Eye, Clock, AlertCircle, Upload } from "lucide-react"
import { useAuth } from "@/components/auth/AuthContext"
import { toast } from "react-hot-toast"

interface ReceiptData {
  id: string
  userId: string
  storeName: string
  amount: number
  image: string
  status: "PENDING" | "VERIFIED" | "REJECTED"
  adminNotes?: string
  createdAt: string
  updatedAt: string
  user: {
    id: string
    name: string
    email: string
  }
}

interface ReceiptFormData {
  storeName: string
  amount: string
  image: string
}

export default function ReceiptsPage() {
  const { user } = useAuth()
  const [receipts, setReceipts] = useState<ReceiptData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [adminNotes, setAdminNotes] = useState("")
  const [formData, setFormData] = useState<ReceiptFormData>({
    storeName: "",
    amount: "",
    image: ""
  })

  const isSuperAdmin = user?.role === "SUPER_ADMIN"
  const isAdmin = user?.role === "ADMIN" || isSuperAdmin

  useEffect(() => {
    fetchReceipts()
  }, [statusFilter])

  const fetchReceipts = async () => {
    try {
      const params = new URLSearchParams()
      if (statusFilter !== "all") {
        params.append('status', statusFilter)
      }
      
      const response = await fetch(`/api/admin/receipts?${params}`)
      if (response.ok) {
        const data = await response.json()
        setReceipts(data)
      } else {
        toast.error("فشل في جلب الإيصالات")
      }
    } catch (error) {
      console.error("Error fetching receipts:", error)
      toast.error("حدث خطأ أثناء جلب الإيصالات")
    } finally {
      setIsLoading(false)
    }
  }

  const handleUploadReceipt = async () => {
    try {
      if (!formData.storeName || !formData.amount || !formData.image) {
        toast.error("يرجى ملء جميع الحقول المطلوبة")
        return
      }

      const response = await fetch('/api/admin/receipts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        toast.success("تم رفع الإيصال بنجاح")
        setIsUploadDialogOpen(false)
        setFormData({
          storeName: "",
          amount: "",
          image: ""
        })
        fetchReceipts()
      } else {
        const error = await response.json()
        toast.error(error.error || "فشل في رفع الإيصال")
      }
    } catch (error) {
      console.error("Error uploading receipt:", error)
      toast.error("حدث خطأ أثناء رفع الإيصال")
    }
  }

  const handleUpdateReceiptStatus = async (receiptId: string, status: "VERIFIED" | "REJECTED") => {
    try {
      const response = await fetch(`/api/admin/receipts/${receiptId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          status,
          adminNotes: adminNotes || undefined
        }),
      })

      if (response.ok) {
        toast.success(`تم ${status === 'VERIFIED' ? 'قبول' : 'رفض'} الإيصال`)
        setAdminNotes("")
        setIsViewDialogOpen(false)
        fetchReceipts()
      } else {
        toast.error("فشل في تحديث حالة الإيصال")
      }
    } catch (error) {
      console.error("Error updating receipt status:", error)
      toast.error("حدث خطأ أثناء تحديث حالة الإيصال")
    }
  }

  const openViewDialog = (receipt: ReceiptData) => {
    setSelectedReceipt(receipt)
    setAdminNotes(receipt.adminNotes || "")
    setIsViewDialogOpen(true)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'DZD'
    }).format(amount)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />قيد المراجعة</Badge>
      case 'VERIFIED':
        return <Badge className="bg-green-100 text-green-800"><Check className="w-3 h-3 mr-1" />مقبول</Badge>
      case 'REJECTED':
        return <Badge variant="destructive"><X className="w-3 h-3 mr-1" />مرفوض</Badge>
      default:
        return <Badge variant="secondary">غير محدد</Badge>
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري تحميل الإيصالات...</p>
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
            <Receipt className="h-8 w-8 text-blue-600" />
            إدارة الإيصالات
          </h1>
          <p className="text-gray-600 mt-2">
            {isAdmin ? "مراجعة وإدارة إيصالات الدفع المرفوعة من العملاء" : "رفع إيصالات الدفع للمراجعة"}
          </p>
        </div>
        
        {!isAdmin && (
          <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                رفع إيصال جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>رفع إيصال دفع</DialogTitle>
                <DialogDescription>
                  ارفع إيصال الدفع للمراجعة من قبل الإدارة
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="storeName">اسم المتجر *</Label>
                  <Input
                    id="storeName"
                    value={formData.storeName}
                    onChange={(e) => setFormData(prev => ({ ...prev, storeName: e.target.value }))}
                    placeholder="أدخل اسم المتجر من الإيصال"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="amount">المبلغ *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="أدخل المبلغ المدفوع"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="image">رابط صورة الإيصال *</Label>
                  <Input
                    id="image"
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                    placeholder="أدخل رابط صورة الإيصال"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={handleUploadReceipt}>
                  رفع الإيصال
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الإيصالات</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{receipts.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">قيد المراجعة</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {receipts.filter(receipt => receipt.status === 'PENDING').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">مقبولة</CardTitle>
            <Check className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {receipts.filter(receipt => receipt.status === 'VERIFIED').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">مرفوضة</CardTitle>
            <X className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {receipts.filter(receipt => receipt.status === 'REJECTED').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>فلترة الإيصالات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex items-center space-x-2">
                <Label htmlFor="status-filter">حالة الإيصال:</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="اختر الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الحالات</SelectItem>
                    <SelectItem value="PENDING">قيد المراجعة</SelectItem>
                    <SelectItem value="VERIFIED">مقبولة</SelectItem>
                    <SelectItem value="REJECTED">مرفوضة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Receipts Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الإيصالات</CardTitle>
          <CardDescription>
            {isAdmin ? "جميع إيصالات الدفع المرفوعة من العملاء" : "إيصالاتك المرفوعة"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {receipts.length === 0 ? (
            <div className="text-center py-8">
              <Receipt className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">لا توجد إيصالات</h3>
              <p className="mt-1 text-sm text-gray-500">
                {isAdmin ? "لم يتم رفع أي إيصالات بعد" : "ابدأ برفع إيصال دفع جديد"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>العميل</TableHead>
                  <TableHead>اسم المتجر</TableHead>
                  <TableHead>المبلغ</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>تاريخ الرفع</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receipts.map((receipt) => (
                  <TableRow key={receipt.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{receipt.user.name}</div>
                        <div className="text-sm text-gray-500">{receipt.user.email}</div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{receipt.storeName}</TableCell>
                    <TableCell>{formatAmount(receipt.amount)}</TableCell>
                    <TableCell>{getStatusBadge(receipt.status)}</TableCell>
                    <TableCell>{formatDate(receipt.createdAt)}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openViewDialog(receipt)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        عرض
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* View Receipt Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>تفاصيل الإيصال</DialogTitle>
            <DialogDescription>
              عرض ومراجعة تفاصيل الإيصال
            </DialogDescription>
          </DialogHeader>
          {selectedReceipt && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-500">العميل</Label>
                  <p className="text-sm font-medium">{selectedReceipt.user.name}</p>
                  <p className="text-sm text-gray-500">{selectedReceipt.user.email}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">اسم المتجر</Label>
                  <p className="text-sm font-medium">{selectedReceipt.storeName}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-500">المبلغ</Label>
                  <p className="text-sm font-medium">{formatAmount(selectedReceipt.amount)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">الحالة</Label>
                  <div className="mt-1">{getStatusBadge(selectedReceipt.status)}</div>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-500">تاريخ الرفع</Label>
                <p className="text-sm">{formatDate(selectedReceipt.createdAt)}</p>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-500">صورة الإيصال</Label>
                <div className="mt-2">
                  <img 
                    src={selectedReceipt.image} 
                    alt="صورة الإيصال" 
                    className="max-w-full h-auto rounded-lg border"
                    style={{ maxHeight: '300px' }}
                  />
                </div>
              </div>
              
              {selectedReceipt.adminNotes && (
                <div>
                  <Label className="text-sm font-medium text-gray-500">ملاحظات الإدارة</Label>
                  <p className="text-sm mt-1 p-2 bg-gray-50 rounded">{selectedReceipt.adminNotes}</p>
                </div>
              )}
              
              {isAdmin && selectedReceipt.status === 'PENDING' && (
                <div>
                  <Label htmlFor="adminNotes">ملاحظات (اختياري)</Label>
                  <Textarea
                    id="adminNotes"
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="أضف ملاحظات حول قرار قبول أو رفض الإيصال"
                    rows={3}
                  />
                </div>
              )}
            </div>
          )}
          {isAdmin && selectedReceipt?.status === 'PENDING' && (
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => handleUpdateReceiptStatus(selectedReceipt.id, 'REJECTED')}
                className="text-red-600 hover:text-red-700"
              >
                <X className="h-4 w-4 mr-1" />
                رفض
              </Button>
              <Button
                onClick={() => handleUpdateReceiptStatus(selectedReceipt.id, 'VERIFIED')}
                className="bg-green-600 hover:bg-green-700"
              >
                <Check className="h-4 w-4 mr-1" />
                قبول
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
