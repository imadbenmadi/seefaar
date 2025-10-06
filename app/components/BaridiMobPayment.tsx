"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Wallet, Upload, Copy, CheckCircle, AlertCircle, Info } from "lucide-react"
import { toast } from "react-hot-toast"

interface BaridiMobSettings { id:string; accountNumber:string; accountName:string; isActive:boolean; instructions?:string; store?:{id:string;name:string;subdomain:string} }
interface AppOffer { id:string; title:string }

interface ReceiptFormData { storeName: string; amount: string; image: string; appOfferId?: string }

interface BaridiMobPaymentProps { storeId?: string; subdomain?: string; className?: string }

export default function BaridiMobPayment({ storeId, subdomain, className = "" }: BaridiMobPaymentProps) {
  const [settings, setSettings] = useState<BaridiMobSettings | null>(null)
  const [platformSettings, setPlatformSettings] = useState<any>(null)
  const [platformOffers, setPlatformOffers] = useState<AppOffer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [formData, setFormData] = useState<ReceiptFormData>({ storeName: "", amount: "", image: "", appOfferId: undefined })

  useEffect(() => { fetchAll() }, [storeId, subdomain])

  const fetchAll = async () => {
    try {
      // store settings
      const params = new URLSearchParams(); if (storeId) params.append('storeId', storeId)
      const [storeRes, platformRes, offersRes] = await Promise.all([
        fetch(`/api/public/baridi-mob?${params}`),
        fetch('/api/public/platform-baridi'),
        fetch('/api/public/app-offers')
      ])
      const [storeData, platformData, offers] = await Promise.all([
        storeRes.ok ? storeRes.json() : null,
        platformRes.ok ? platformRes.json() : null,
        offersRes.ok ? offersRes.json() : []
      ])
      if (storeData && storeData.isActive) setSettings(storeData)
      if (platformData && platformData.isActive) setPlatformSettings(platformData)
      setPlatformOffers(Array.isArray(offers) ? offers : [])
      if (storeData?.store?.name) setFormData(prev => ({ ...prev, storeName: storeData.store.name }))
      else if (platformData) setFormData(prev => ({ ...prev, storeName: 'Platform' }))
    } finally { setIsLoading(false) }
  }

  const handleCopyAccountNumber = (num: string) => { navigator.clipboard.writeText(num); toast.success("تم نسخ رقم الحساب") }

  const handleUploadReceipt = async () => {
    try {
      if (!formData.storeName || !formData.amount || !formData.image) { toast.error("يرجى ملء جميع الحقول المطلوبة"); return }
      setIsUploading(true)
      const res = await fetch('/api/admin/receipts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
      if (!res.ok) { const e = await res.json().catch(()=>({})); throw new Error(e.error || 'فشل في رفع الإيصال') }
      toast.success("تم رفع الإيصال بنجاح وسيتم مراجعته قريباً")
      setIsUploadDialogOpen(false)
      setFormData(prev => ({ ...prev, amount: "", image: "" }))
    } catch (e:any) { toast.error(e.message) } finally { setIsUploading(false) }
  }

  const active = settings?.isActive || platformSettings?.isActive
  const accountNumber = settings?.accountNumber || platformSettings?.accountNumber
  const accountName = settings?.accountName || platformSettings?.accountName
  const instructions = settings?.instructions || platformSettings?.instructions

  if (isLoading || !active) return null

  return (
    <div className={`${className}`}>
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <Wallet className="h-6 w-6" /> الدفع عبر بريدي موب
          </CardTitle>
          <CardDescription className="text-green-700">ادفع بسهولة وأمان باستخدام محفظة بريدي موب</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-white p-4 rounded-lg border">
            <div className="grid gap-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium text-gray-600">رقم حساب بريدي موب</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="bg-gray-100 px-3 py-2 rounded text-lg font-mono font-bold text-green-700">{accountNumber}</code>
                    <Button variant="outline" size="sm" onClick={() => handleCopyAccountNumber(accountNumber)} className="h-10">نسخ</Button>
                  </div>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">اسم المستفيد</Label>
                <p className="text-lg font-semibold text-gray-900 mt-1">{accountName}</p>
              </div>
            </div>
          </div>

          {/* Platform offer selector */}
          {platformOffers.length > 0 && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <Label className="text-sm font-medium text-blue-800 mb-2 block">اختر عرض المنصة (اختياري)</Label>
              <Select value={formData.appOfferId} onValueChange={(v)=>setFormData(prev=>({...prev, appOfferId: v }))}>
                <SelectTrigger className="bg-white"><SelectValue placeholder="اختر العرض" /></SelectTrigger>
                <SelectContent>
                  {platformOffers.map(o => (<SelectItem key={o.id} value={o.id}>{o.title}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          )}

          {instructions && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-start gap-2">
                <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-blue-800 mb-2">تعليمات الدفع</h4>
                  <div className="text-sm text-blue-700 whitespace-pre-wrap">{instructions}</div>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex-1 bg-green-600 hover:bg-green-700">
                  <Upload className="h-4 w-4 mr-2" /> رفع إيصال الدفع
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2"><Wallet className="h-5 w-5 text-green-600" /> رفع إيصال دفع</DialogTitle>
                  <DialogDescription>ارفع إيصال الدفع بعد إتمام التحويل</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="storeName">اسم الجهة *</Label>
                    <Input id="storeName" value={formData.storeName} onChange={(e) => setFormData(prev => ({ ...prev, storeName: e.target.value }))} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="amount">المبلغ (دج) *</Label>
                    <Input id="amount" type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="image">رابط صورة الإيصال *</Label>
                    <Input id="image" type="url" value={formData.image} onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))} />
                  </div>
                  {platformOffers.length > 0 && (
                    <div className="grid gap-2">
                      <Label>عرض المنصة (اختياري)</Label>
                      <Select value={formData.appOfferId} onValueChange={(v)=>setFormData(prev=>({...prev, appOfferId: v }))}>
                        <SelectTrigger className="bg-white"><SelectValue placeholder="اختر العرض" /></SelectTrigger>
                        <SelectContent>
                          {platformOffers.map(o => (<SelectItem key={o.id} value={o.id}>{o.title}</SelectItem>))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button type="submit" onClick={handleUploadReceipt} disabled={isUploading} className="bg-green-600 hover:bg-green-700">
                    {isUploading ? 'جاري الرفع...' : 'رفع الإيصال'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="text-green-700">خدمة دفع آمنة ومضمونة</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
