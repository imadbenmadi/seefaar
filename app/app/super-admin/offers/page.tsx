"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Gift, Plus } from "lucide-react"
import { toast } from "react-hot-toast"

export default function SuperAdminOffersPage() {
  const [offers, setOffers] = useState<any[]>([])
  const [stores, setStores] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    title: "",
    bulletPoints: "",
    price: "",
    image: "",
    discount: "",
    validFrom: "",
    validUntil: "",
    storeId: "",
  })

  useEffect(() => {
    const load = async () => {
      try {
        const [offersRes, storesRes] = await Promise.all([
          fetch('/api/public/app-offers', { cache: 'no-store' }),
          fetch('/api/super-admin/stores', { cache: 'no-store' })
        ])
        const [offersData, storesData] = await Promise.all([
          offersRes.ok ? offersRes.json() : [],
          storesRes.ok ? storesRes.json() : []
        ])
        setOffers(Array.isArray(offersData) ? offersData : [])
        setStores(Array.isArray(storesData) ? storesData : [])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const createOffer = async () => {
    try {
        if (!form.title || !form.price || !form.discount || !form.validFrom || !form.validUntil) {
          toast.error("يرجى تعبئة جميع الحقول المطلوبة")
        return
      }
      if (new Date(form.validFrom) >= new Date(form.validUntil)) {
          toast.error("تاريخ البداية يجب أن يسبق تاريخ الانتهاء")
        return
      }
      const res = await fetch('/api/super-admin/app-offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          bulletPoints: form.bulletPoints,
          price: form.price,
          image: form.image,
          discount: form.discount,
          validFrom: form.validFrom,
          validUntil: form.validUntil,
          isActive: true
        })
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Failed to create offer')
      }
      toast.success("تم إنشاء العرض")
      setOpen(false)
      setForm({ title: "", bulletPoints: "", price: "", image: "", discount: "", validFrom: "", validUntil: "", storeId: "" })
      // refresh list
      const refreshed = await fetch('/api/public/app-offers', { cache: 'no-store' }).then(r => r.json())
      setOffers(Array.isArray(refreshed) ? refreshed : [])
    } catch (e:any) {
      toast.error(e.message)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Gift className="h-6 w-6" /> العروض
        </h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" /> إنشاء عرض
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[520px]">
            <DialogHeader>
              <DialogTitle>إنشاء عرض</DialogTitle>
              <DialogDescription>إنشاء عرض جديد لمتجر محدد</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3 py-2">
              <div className="grid gap-1">
                <Label>العنوان *</Label>
                <Input value={form.title} onChange={(e)=>setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="grid gap-1">
                <Label>نقاط موجزة (كل سطر نقطة)</Label>
                <Textarea rows={4} placeholder={'• نقطة 1\n• نقطة 2'} value={form.bulletPoints} onChange={(e)=>setForm({ ...form, bulletPoints: e.target.value })} />
              </div>
              <div className="grid gap-1">
                <Label>رابط الصورة</Label>
                <Input value={form.image} onChange={(e)=>setForm({ ...form, image: e.target.value })} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="grid gap-1">
                  <Label>السعر *</Label>
                  <Input type="number" min={0} step={0.01} value={form.price} onChange={(e)=>setForm({ ...form, price: e.target.value })} />
                </div>
                <div className="grid gap-1">
                  <Label>الخصم (%) *</Label>
                  <Input type="number" min={1} max={100} value={form.discount} onChange={(e)=>setForm({ ...form, discount: e.target.value })} />
                </div>
                <div className="grid gap-1">
                  <Label>ساري من *</Label>
                  <Input type="date" value={form.validFrom} onChange={(e)=>setForm({ ...form, validFrom: e.target.value })} />
                </div>
                <div className="grid gap-1">
                  <Label>ساري حتى *</Label>
                  <Input type="date" value={form.validUntil} onChange={(e)=>setForm({ ...form, validUntil: e.target.value })} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={createOffer}>إنشاء</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>كل العروض</CardTitle>
          <CardDescription>أحدث العروض عبر جميع المتاجر</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center text-gray-500">جاري التحميل...</div>
          ) : offers.length === 0 ? (
            <div className="text-center text-gray-500">لا توجد عروض</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>العنوان</TableHead>
                  <TableHead>الخصم</TableHead>
                  <TableHead>المتجر</TableHead>
                  <TableHead>ساري حتى</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {offers.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell>{o.title}</TableCell>
                    <TableCell>{o.discount}%</TableCell>
                    <TableCell>{o.store?.name}</TableCell>
                    <TableCell>{new Date(o.validUntil).toLocaleDateString()}</TableCell>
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
