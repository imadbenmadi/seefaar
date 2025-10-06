"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Receipt, ExternalLink, Check, X } from "lucide-react"

export default function SuperAdminReceiptsPage() {
  const [receipts, setReceipts] = useState<any[]>([])

  useEffect(() => {
    const load = async () => {
      const res = await fetch('/api/admin/receipts', { cache: 'no-store' })
      const data = await res.json()
      setReceipts(Array.isArray(data) ? data : [])
    }
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Receipt className="h-6 w-6" /> الإيصالات
        </h1>
        <Button asChild>
          <a href="/admin/receipts" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
            المراجعة في لوحة المتجر <ExternalLink className="h-4 w-4" />
          </a>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>كل الإيصالات</CardTitle>
          <CardDescription>أحدث الإيصالات المرفوعة</CardDescription>
        </CardHeader>
        <CardContent>
          {receipts.length === 0 ? (
            <div className="text-center text-gray-500">لا توجد إيصالات بعد</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المستخدم</TableHead>
                  <TableHead>المتجر</TableHead>
                  <TableHead>المبلغ</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>التاريخ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receipts.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.user?.name || '-'}</TableCell>
                    <TableCell>{r.storeName}</TableCell>
                    <TableCell>{r.amount}</TableCell>
                    <TableCell>
                      {r.status === 'VERIFIED' ? (
                        <span className="inline-flex items-center gap-1 text-green-700"><Check className="h-3 w-3"/> تم التحقق</span>
                      ) : r.status === 'REJECTED' ? (
                        <span className="inline-flex items-center gap-1 text-red-700"><X className="h-3 w-3"/> مرفوض</span>
                      ) : (
                        'قيد المراجعة'
                      )}
                    </TableCell>
                    <TableCell>{new Date(r.createdAt).toLocaleDateString()}</TableCell>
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
