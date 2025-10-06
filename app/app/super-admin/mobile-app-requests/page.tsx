"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface MobileAppRequestRow {
  id: string
  storeId: string
  storeSubdomain?: string
  storeName?: string
  phone: string
  status: string
  createdAt: string
}

export default function MobileAppRequestsPage() {
  const [rows, setRows] = useState<MobileAppRequestRow[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/super-admin/mobile-app-requests", { cache: "no-store", credentials: "include" })
      if (res.ok) {
        const data = await res.json()
        setRows(data)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/super-admin/mobile-app-requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
      credentials: "include",
    })
    load()
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">طلبات تطبيقات الجوال</h1>
      <Card>
        <CardHeader>
          <CardTitle>القائمة</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>جارٍ التحميل...</p>
          ) : rows.length === 0 ? (
            <p>لا توجد طلبات</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left border-b">
                    <th className="p-2">المتجر</th>
                    <th className="p-2">النطاق الفرعي</th>
                    <th className="p-2">الهاتف</th>
                    <th className="p-2">الحالة</th>
                    <th className="p-2">التاريخ</th>
                    <th className="p-2">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b">
                      <td className="p-2">{r.storeName || r.storeId}</td>
                      <td className="p-2">{r.storeSubdomain || '-'}</td>
                      <td className="p-2">{r.phone}</td>
                      <td className="p-2">{r.status}</td>
                      <td className="p-2">{new Date(r.createdAt).toLocaleString()}</td>
                      <td className="p-2 space-x-2 rtl:space-x-reverse">
                        <Button variant="outline" size="sm" onClick={() => updateStatus(r.id, "CALLED")}>تم الاتصال</Button>
                        <Button variant="outline" size="sm" onClick={() => updateStatus(r.id, "DONE")}>مكتمل</Button>
                        <Button variant="destructive" size="sm" onClick={() => updateStatus(r.id, "REJECTED")}>رفض</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}


