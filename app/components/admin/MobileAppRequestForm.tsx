"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Smartphone } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function MobileAppRequestForm() {
  const [phone, setPhone] = useState("")
  const [sending, setSending] = useState(false)
  const { toast } = useToast()

  const submit = async () => {
    if (!phone || phone.trim().length < 6) {
      toast({ title: "خطأ", description: "من فضلك أدخل رقم هاتف صحيح", variant: "destructive" })
      return
    }
    setSending(true)
    try {
      const res = await fetch("/api/admin/mobile-app-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      })
      if (res.ok) {
        toast({ title: "تم الإرسال", description: "سيتم التواصل معك قريبًا بخصوص تطبيق الجوال" })
        setPhone("")
      } else {
        const data = await res.json().catch(() => ({ message: "فشل الإرسال" }))
        toast({ title: "فشل الإرسال", description: data.message || "حدث خطأ", variant: "destructive" })
      }
    } catch {
      toast({ title: "خطأ", description: "حدث خطأ أثناء الإرسال", variant: "destructive" })
    } finally {
      setSending(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>اطلب تطبيقك الجوال</CardTitle>
        <CardDescription>ادخل رقم هاتفك، وسيتواصل معك المشرف العام لرفعه على بلاي ستور</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Smartphone className="w-4 h-4" />
            <span>بلاي ستور</span>
          </div>
          <div className="flex gap-2">
            <Input type="tel" placeholder="رقم الهاتف" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Button onClick={submit} disabled={sending}>{sending ? "جارٍ الإرسال..." : "إرسال"}</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}


