"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Receipt, Upload } from "lucide-react"
import BaridiMobPayment from "@/components/BaridiMobPayment"
import { toast } from "react-hot-toast"

interface ReceiptData {
  id: string
  storeName: string
  amount: number
  image: string
  status: "PENDING" | "VERIFIED" | "REJECTED"
  createdAt: string
}

export default function ClientReceiptsPage() {
  const [receipts, setReceipts] = useState<ReceiptData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchReceipts()
  }, [])

  const fetchReceipts = async () => {
    try {
      const response = await fetch('/api/receipts')
      if (response.ok) {
        const data = await response.json()
        setReceipts(data)
      } else if (response.status === 401) {
        // Not logged in; nothing to show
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

  const formatAmount = (amount: number) => new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'DZD' }).format(amount)
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('ar-SA')

  return (
    <div className="container mx-auto px-4 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Receipt className="h-8 w-8 text-blue-600" />
            إيصالاتي
          </h1>
          <p className="text-gray-600 mt-2">رفع ومتابعة إيصالات الدفع عبر بريدي موب</p>
        </div>
      </div>

      {/* Baridi Mob payment and upload */}
      <BaridiMobPayment className="max-w-3xl" />

      {/* Recent receipts */}
      <Card>
        <CardHeader>
          <CardTitle>الإيصالات الأخيرة</CardTitle>
          <CardDescription>سجل الإيصالات التي قمت برفعها</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center text-gray-500">جاري التحميل...</div>
          ) : receipts.length === 0 ? (
            <div className="text-center text-gray-500">لم تقم برفع أي إيصال بعد</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المتجر</TableHead>
                  <TableHead>المبلغ</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>الصورة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receipts.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.storeName}</TableCell>
                    <TableCell>{formatAmount(r.amount)}</TableCell>
                    <TableCell>
                      {r.status === 'PENDING' && <Badge className="bg-yellow-100 text-yellow-800">قيد المراجعة</Badge>}
                      {r.status === 'VERIFIED' && <Badge className="bg-green-100 text-green-800">مقبول</Badge>}
                      {r.status === 'REJECTED' && <Badge variant="destructive">مرفوض</Badge>}
                    </TableCell>
                    <TableCell>{formatDate(r.createdAt)}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <a href={r.image} target="_blank" rel="noopener noreferrer">
                          <Upload className="h-4 w-4 mr-1" /> عرض
                        </a>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
