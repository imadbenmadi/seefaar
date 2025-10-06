"use client"

import { useState, useEffect, useRef } from "react"
import { toast } from "react-toastify"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { formatCurrency, formatDate } from "@/lib/utils"
import { CheckCircle, XCircle, AlertCircle, Upload, Download } from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  pendingCommission: number
  confirmedCommission: number
  paidCommission: number
}

interface PaymentMethod {
  id: string
  name: string
  type: string
  details: string
}

interface WithdrawalRequest {
  id: string
  userId: string
  user: User
  amount: number
  status: string
  createdAt: string
  updatedAt: string
  notes: string | null
  adminNotes: string | null
  paymentMethodId: string
  paymentMethod: PaymentMethod
  paymentProof: string | null
}

export default function WithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>("PENDING")
  const [selectedRequest, setSelectedRequest] = useState<WithdrawalRequest | null>(null)
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false)
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [adminNotes, setAdminNotes] = useState<string>("")
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchWithdrawalRequests()
  }, [statusFilter])

  const fetchWithdrawalRequests = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/admin/withdrawals?status=${statusFilter}`)
      
      if (!response.ok) {
        throw new Error("Failed to fetch withdrawal requests")
      }
      
      const data = await response.json()
      setWithdrawals(data)
    } catch (error) {
      console.error("Error fetching withdrawal requests:", error)
      toast.error("Failed to load withdrawal requests")
    } finally {
      setLoading(false)
    }
  }

  const handleViewRequest = (request: WithdrawalRequest) => {
    setSelectedRequest(request)
    setIsViewDialogOpen(true)
  }

  const handleApproveRequest = (request: WithdrawalRequest) => {
    setSelectedRequest(request)
    setAdminNotes("")
    setPaymentProofFile(null)
    setIsApproveDialogOpen(true)
  }

  const handleRejectRequest = (request: WithdrawalRequest) => {
    setSelectedRequest(request)
    setAdminNotes("")
    setIsRejectDialogOpen(true)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPaymentProofFile(e.target.files[0])
    }
  }

  const submitApproval = async () => {
    if (!selectedRequest) return
    
    if (!paymentProofFile) {
      toast.error("يرجى تحميل صورة إثبات الدفع")
      return
    }

    try {
      // First upload the image
      const formData = new FormData()
      formData.append('file', paymentProofFile)
      formData.append('withdrawalId', selectedRequest.id)
      
      const uploadResponse = await fetch('/api/admin/withdrawals/upload-proof', {
        method: 'POST',
        body: formData
      })
      
      if (!uploadResponse.ok) {
        throw new Error("Failed to upload payment proof")
      }
      
      const uploadData = await uploadResponse.json()
      const proofUrl = uploadData.url
      
      // Then update the withdrawal request
      const response = await fetch(`/api/admin/withdrawals/${selectedRequest.id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          adminNotes,
          paymentProof: proofUrl
        })
      })
      
      if (!response.ok) {
        throw new Error("Failed to approve withdrawal request")
      }
      
      toast.success("تم قبول طلب السحب بنجاح")
      setIsApproveDialogOpen(false)
      fetchWithdrawalRequests()
    } catch (error) {
      console.error("Error approving withdrawal request:", error)
      toast.error("Failed to approve withdrawal request")
    }
  }

  const submitRejection = async () => {
    if (!selectedRequest) return
    
    if (!adminNotes) {
      toast.error("يرجى إضافة سبب الرفض")
      return
    }

    try {
      const response = await fetch(`/api/admin/withdrawals/${selectedRequest.id}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          adminNotes
        })
      })
      
      if (!response.ok) {
        throw new Error("Failed to reject withdrawal request")
      }
      
      toast.success("تم رفض طلب السحب")
      setIsRejectDialogOpen(false)
      fetchWithdrawalRequests()
    } catch (error) {
      console.error("Error rejecting withdrawal request:", error)
      toast.error("Failed to reject withdrawal request")
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge className="bg-yellow-500">قيد الانتظار</Badge>
      case "APPROVED":
        return <Badge className="bg-green-500">مقبول</Badge>
      case "REJECTED":
        return <Badge className="bg-red-500">مرفوض</Badge>
      case "PAID":
        return <Badge className="bg-blue-500">مدفوع</Badge>
      default:
        return <Badge className="bg-gray-500">{status}</Badge>
    }
  }

  const getPaymentMethodName = (type: string) => {
    switch (type) {
      case "BANK_ACCOUNT":
        return "حساب بنكي"
      case "PAYPAL":
        return "باي بال"
      case "CCP":
        return "CCP"
      case "BARIDIMOB":
        return "بريدي موب"
      case "FLEXY":
        return "فليكسي"
      default:
        return type
    }
  }

  const formatPaymentDetails = (type: string, details: string) => {
    return (
      <div>
        <p className="font-semibold">{getPaymentMethodName(type)}</p>
        <p className="text-sm whitespace-pre-wrap">{details}</p>
      </div>
    )
  }

  if (loading && withdrawals.length === 0) {
    return (
      <div className="container py-10 text-center">
        <h1 className="text-2xl font-bold mb-6">طلبات السحب</h1>
        <p>جاري تحميل طلبات السحب...</p>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">إدارة طلبات السحب</h1>
        <p className="text-gray-600">إدارة طلبات سحب العمولات للشركاء</p>
      </div>
      
      <div className="mb-6">
        <Tabs defaultValue={statusFilter} onValueChange={setStatusFilter}>
          <TabsList className="flex border-b">
            <TabsTrigger 
              value="PENDING" 
              className="px-4 py-2 border-b-2 border-transparent cursor-pointer hover:text-blue-600 hover:border-blue-600 [&[data-state=active]]:border-blue-600 [&[data-state=active]]:text-blue-600"
            >
              قيد الانتظار ({withdrawals.filter(w => w.status === "PENDING").length})
            </TabsTrigger>
            <TabsTrigger 
              value="APPROVED" 
              className="px-4 py-2 border-b-2 border-transparent cursor-pointer hover:text-blue-600 hover:border-blue-600 [&[data-state=active]]:border-blue-600 [&[data-state=active]]:text-blue-600"
            >
              مقبول
            </TabsTrigger>
            <TabsTrigger 
              value="REJECTED" 
              className="px-4 py-2 border-b-2 border-transparent cursor-pointer hover:text-blue-600 hover:border-blue-600 [&[data-state=active]]:border-blue-600 [&[data-state=active]]:text-blue-600"
            >
              مرفوض
            </TabsTrigger>
            <TabsTrigger 
              value="PAID" 
              className="px-4 py-2 border-b-2 border-transparent cursor-pointer hover:text-blue-600 hover:border-blue-600 [&[data-state=active]]:border-blue-600 [&[data-state=active]]:text-blue-600"
            >
              مدفوع
            </TabsTrigger>
            <TabsTrigger 
              value="ALL" 
              className="px-4 py-2 border-b-2 border-transparent cursor-pointer hover:text-blue-600 hover:border-blue-600 [&[data-state=active]]:border-blue-600 [&[data-state=active]]:text-blue-600"
            >
              الكل
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      
      {withdrawals.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-2">لا توجد طلبات سحب</h2>
          <p className="text-gray-500">لا توجد طلبات سحب في هذه الفئة</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>التاريخ</TableHead>
                <TableHead>المستخدم</TableHead>
                <TableHead>المبلغ</TableHead>
                <TableHead>طريقة الدفع</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {withdrawals.map((withdrawal) => (
                <TableRow key={withdrawal.id}>
                  <TableCell>{formatDate(withdrawal.createdAt)}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{withdrawal.user.name}</p>
                      <p className="text-sm text-gray-500">{withdrawal.user.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{formatCurrency(withdrawal.amount)}</TableCell>
                  <TableCell>{getPaymentMethodName(withdrawal.paymentMethod.type)}</TableCell>
                  <TableCell>{getStatusBadge(withdrawal.status)}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Button
                        size="sm"
                        onClick={() => handleViewRequest(withdrawal)}
                        className="h-8 px-2 text-xs"
                      >
                        عرض التفاصيل
                      </Button>
                      
                      {withdrawal.status === "PENDING" && (
                        <>
                          <Button
                            size="sm"
                            className="h-8 px-2 text-xs bg-green-600 hover:bg-green-700"
                            onClick={() => handleApproveRequest(withdrawal)}
                          >
                            قبول
                          </Button>
                          
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRejectRequest(withdrawal)}
                            className="h-8 px-2 text-xs"
                          >
                            رفض
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      
      {/* View Request Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent dir="rtl" className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل طلب السحب</DialogTitle>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <h3 className="font-semibold mb-2">معلومات المستخدم</h3>
                  <p><span className="font-medium">الاسم:</span> {selectedRequest.user.name}</p>
                  <p><span className="font-medium">البريد الإلكتروني:</span> {selectedRequest.user.email}</p>
                  <p><span className="font-medium">العمولات المعلقة:</span> {formatCurrency(selectedRequest.user.pendingCommission)}</p>
                  <p><span className="font-medium">العمولات المؤكدة:</span> {formatCurrency(selectedRequest.user.confirmedCommission)}</p>
                  <p><span className="font-medium">العمولات المدفوعة:</span> {formatCurrency(selectedRequest.user.paidCommission)}</p>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-2">معلومات الطلب</h3>
                  <p><span className="font-medium">المبلغ:</span> {formatCurrency(selectedRequest.amount)}</p>
                  <p><span className="font-medium">طريقة الدفع:</span> {getPaymentMethodName(selectedRequest.paymentMethod.type)}</p>
                  <p><span className="font-medium">الحالة:</span> {getStatusBadge(selectedRequest.status)}</p>
                  <p><span className="font-medium">تاريخ الطلب:</span> {formatDate(selectedRequest.createdAt)}</p>
                </div>
              </div>
              
              <div className="mt-4">
                <h3 className="font-semibold mb-2">تفاصيل الحساب</h3>
                <div className="p-3 bg-gray-50 rounded border">
                  <pre className="whitespace-pre-wrap text-sm">{selectedRequest.notes}</pre>
                </div>
              </div>
              
              {selectedRequest.adminNotes && (
                <div className="mt-4">
                  <h3 className="font-semibold mb-2">ملاحظات الإدارة</h3>
                  <div className="p-3 bg-gray-50 rounded border">
                    <pre className="whitespace-pre-wrap text-sm">{selectedRequest.adminNotes}</pre>
                  </div>
                </div>
              )}
              
              {selectedRequest.paymentProof && (
                <div className="mt-4">
                  <h3 className="font-semibold mb-2">إثبات الدفع</h3>
                  <div className="p-3 bg-gray-50 rounded border">
                    <a 
                      href={selectedRequest.paymentProof} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center text-blue-600 hover:underline"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      عرض إثبات الدفع
                    </a>
                    <img 
                      src={selectedRequest.paymentProof} 
                      alt="إثبات الدفع" 
                      className="mt-2 max-w-full h-auto max-h-[300px] rounded" 
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              إغلاق
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Approve Request Dialog */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>تأكيد الموافقة على طلب السحب</DialogTitle>
            <DialogDescription>
              سيتم تحويل حالة العمولات من "مؤكدة" إلى "مدفوعة" بعد الموافقة
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="py-4 space-y-4">
              <div className="flex justify-between items-center">
                <span>المبلغ:</span>
                <span className="font-bold">{formatCurrency(selectedRequest.amount)}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span>المستخدم:</span>
                <span>{selectedRequest.user.name}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span>طريقة الدفع:</span>
                <span>{getPaymentMethodName(selectedRequest.paymentMethod.type)}</span>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="admin-notes">ملاحظات الإدارة</Label>
                  <Textarea
                    id="admin-notes"
                    placeholder="أضف ملاحظات للموافقة (اختياري)"
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="mt-2"
                  />
                </div>
                
                <div>
                  <Label htmlFor="payment-proof">إثبات الدفع *</Label>
                  <Input
                    id="payment-proof"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    ref={fileInputRef}
                    className="mt-2"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    يرجى تحميل صورة إثبات الدفع (صورة الإيصال، لقطة شاشة التحويل، إلخ)
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsApproveDialogOpen(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={submitApproval} 
              className="bg-green-600 hover:bg-green-700"
            >
              موافقة على الطلب
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Reject Request Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>رفض طلب السحب</DialogTitle>
            <DialogDescription>
              يرجى تقديم سبب رفض الطلب
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="py-4 space-y-4">
              <div className="flex justify-between items-center">
                <span>المبلغ:</span>
                <span className="font-bold">{formatCurrency(selectedRequest.amount)}</span>
              </div>
              
              <div>
                <Label htmlFor="rejection-reason">سبب الرفض *</Label>
                <Textarea
                  id="rejection-reason"
                  placeholder="أدخل سبب رفض الطلب"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="mt-2"
                  required
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={submitRejection} 
              variant="destructive"
            >
              رفض الطلب
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
} 