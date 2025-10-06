"use client"

import { useEffect, useMemo, useState } from "react"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [status, setStatus] = useState<string>("all")
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/super-admin/orders", { cache: "no-store" })
        const data = await res.json()
        setOrders(Array.isArray(data) ? data : [])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = status === "all" || o.status === status
      const matchQuery = query.length === 0 ||
        o.id?.toLowerCase().includes(query.toLowerCase()) ||
        o.user?.name?.toLowerCase().includes(query.toLowerCase())
      return matchStatus && matchQuery
    })
  }, [orders, status, query])

  const badgeFor = (s: string) => {
    switch (s) {
      case "PENDING":
        return <Badge className="bg-yellow-100 text-yellow-800">قيد المعالجة</Badge>
      case "CONFIRMED":
        return <Badge className="bg-blue-100 text-blue-800">مؤكد</Badge>
      case "SHIPPED":
        return <Badge className="bg-purple-100 text-purple-800">تم الشحن</Badge>
      case "DELIVERED":
        return <Badge className="bg-green-100 text-green-800">تم التسليم</Badge>
      case "CANCELLED":
        return <Badge variant="destructive">ملغي</Badge>
      default:
        return <Badge variant="secondary">{s}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">الطلبات</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>عوامل التصفية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-3">
            <Input placeholder="ابحث بالمعرف أو المستخدم" value={query} onChange={(e) => setQuery(e.target.value)} />
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="PENDING">قيد المعالجة</SelectItem>
                <SelectItem value="CONFIRMED">مؤكد</SelectItem>
                <SelectItem value="SHIPPED">تم الشحن</SelectItem>
                <SelectItem value="DELIVERED">تم التسليم</SelectItem>
                <SelectItem value="CANCELLED">ملغي</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>الطلبات</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center text-gray-500">جاري التحميل...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center text-gray-500">لا توجد طلبات</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المعرف</TableHead>
                  <TableHead>المستخدم</TableHead>
                  <TableHead>الإجمالي</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>التاريخ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono">{o.id.slice(0, 8)}</TableCell>
                    <TableCell>{o.user ? o.user.name : "-"}</TableCell>
                    <TableCell>{o.totalAmount}</TableCell>
                    <TableCell>{badgeFor(o.status)}</TableCell>
                    <TableCell>{new Date(o.createdAt).toLocaleDateString()}</TableCell>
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