"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Wallet, ExternalLink, CheckCircle, AlertCircle } from "lucide-react"

export default function SuperAdminBaridiMobPage() {
  const [rows, setRows] = useState<any[]>([])
  const [platform, setPlatform] = useState<any>(null)
  const [form, setForm] = useState({ accountNumber: '', accountName: '', isActive: true, instructions: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const load = async () => {
      // Fetch all stores then fetch settings per store
      const storesRes = await fetch('/api/super-admin/stores', { cache: 'no-store' })
      const stores = await storesRes.json()
      // platform settings
      const platformRes = await fetch('/api/super-admin/platform-baridi', { cache: 'no-store' })
      const platformData = platformRes.ok ? await platformRes.json() : null
      setPlatform(platformData)
      if (platformData) {
        setForm({
          accountNumber: platformData.accountNumber || '',
          accountName: platformData.accountName || '',
          isActive: platformData.isActive ?? true,
          instructions: platformData.instructions || ''
        })
      }
      const settings = await Promise.all(
        stores.map(async (s: any) => {
          const res = await fetch(`/api/public/baridi-mob?storeId=${s.id}`, { cache: 'no-store' })
          const data = await res.json()
          return { store: s, settings: data }
        })
      )
      setRows(settings)
    }
    load()
  }, [])

  const savePlatform = async () => {
    if (!form.accountNumber || !form.accountName) return
    setSaving(true)
    try {
      const res = await fetch('/api/super-admin/platform-baridi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const data = await res.json()
      if (res.ok) {
        setPlatform(data)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Wallet className="h-6 w-6" /> بريدي موب
        </h1>
      </div>

      {/* Platform settings */}
      <Card>
        <CardHeader>
          <CardTitle>حساب بريدي موب للمنصة</CardTitle>
          <CardDescription>تعيين الحساب العام المستخدم في العروض والدفعات عبر الإيصالات</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>رقم الحساب *</Label>
              <Input value={form.accountNumber} onChange={(e)=>setForm(prev=>({...prev, accountNumber: e.target.value}))} placeholder="مثال: 0123456789" />
            </div>
            <div className="space-y-2">
              <Label>اسم صاحب الحساب *</Label>
              <Input value={form.accountName} onChange={(e)=>setForm(prev=>({...prev, accountName: e.target.value}))} placeholder="اسم المالك" />
            </div>
            <div className="space-y-2">
              <Label>تعليمات (اختياري)</Label>
              <Textarea rows={4} value={form.instructions} onChange={(e)=>setForm(prev=>({...prev, instructions: e.target.value}))} placeholder={"- أرسل المبلغ\n- ارفع إيصال الدفع\n- ضع مرجع الطلب"} />
            </div>
            <div className="flex items-center gap-3 mt-6">
              <Switch id="active" checked={form.isActive} onCheckedChange={(v)=>setForm(prev=>({...prev, isActive: v}))} />
              <Label htmlFor="active">مفعل</Label>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <Button onClick={savePlatform} disabled={saving || !form.accountNumber || !form.accountName}>
              {saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>إعدادات المتاجر</CardTitle>
          <CardDescription>حالة بريدي موب لكل متجر</CardDescription>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? (
            <div className="text-center text-gray-500">لا توجد بيانات</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المتجر</TableHead>
                  <TableHead>الحساب</TableHead>
                  <TableHead>الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.store.id}>
                    <TableCell>{r.store.name}</TableCell>
                    <TableCell>{r.settings?.accountNumber || '-'}</TableCell>
                    <TableCell>
                      {r.settings?.isActive ? (
                        <span className="inline-flex items-center gap-1 text-green-700"><CheckCircle className="h-4 w-4"/> مفعل</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-700"><AlertCircle className="h-4 w-4"/> غير مفعل</span>
                      )}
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
