"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Wallet, Save, CreditCard, Info, AlertCircle, CheckCircle } from "lucide-react"
import { useAuth } from "@/components/auth/AuthContext"
import { toast } from "react-hot-toast"

interface BaridiMobSettings {
  id: string
  storeId: string
  accountNumber: string
  accountName: string
  isActive: boolean
  instructions?: string
  createdAt: string
  updatedAt: string
  store: {
    id: string
    name: string
    subdomain: string
  }
}

interface FormData {
  accountNumber: string
  accountName: string
  isActive: boolean
  instructions: string
}

export default function BaridiMobPage() {
  const { user, currentStore } = useAuth()
  const [settings, setSettings] = useState<BaridiMobSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState<FormData>({
    accountNumber: "",
    accountName: "",
    isActive: true,
    instructions: ""
  })

  const isSuperAdmin = user?.role === "SUPER_ADMIN"

  useEffect(() => {
    if (currentStore) {
      fetchSettings()
    }
  }, [currentStore])

  const fetchSettings = async () => {
    try {
      const params = new URLSearchParams()
      if (currentStore) {
        params.append('storeId', currentStore.id)
      }
      
      const response = await fetch(`/api/admin/baridi-mob?${params}`)
      if (response.ok) {
        const data = await response.json()
        if (data) {
          setSettings(data)
          setFormData({
            accountNumber: data.accountNumber,
            accountName: data.accountName,
            isActive: data.isActive,
            instructions: data.instructions || ""
          })
        }
      } else if (response.status !== 404) {
        toast.error("فشل في جلب إعدادات بريدي موب")
      }
    } catch (error) {
      console.error("Error fetching Baridi Mob settings:", error)
      toast.error("حدث خطأ أثناء جلب الإعدادات")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveSettings = async () => {
    try {
      if (!formData.accountNumber || !formData.accountName) {
        toast.error("يرجى ملء جميع الحقول المطلوبة")
        return
      }

      if (!currentStore) {
        toast.error("لم يتم العثور على بيانات المتجر")
        return
      }

      setIsSaving(true)

      const response = await fetch('/api/admin/baridi-mob', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          storeId: currentStore.id
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setSettings(data)
        toast.success("تم حفظ إعدادات بريدي موب بنجاح")
      } else {
        const error = await response.json()
        toast.error(error.error || "فشل في حفظ الإعدادات")
      }
    } catch (error) {
      console.error("Error saving Baridi Mob settings:", error)
      toast.error("حدث خطأ أثناء حفظ الإعدادات")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري تحميل إعدادات بريدي موب...</p>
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
            <Wallet className="h-8 w-8 text-green-600" />
            إعدادات بريدي موب
          </h1>
          <p className="text-gray-600 mt-2">
            إعداد معلومات حساب بريدي موب لاستقبال المدفوعات
          </p>
        </div>
      </div>

      {/* Information Card */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Info className="h-5 w-5" />
            معلومات مهمة حول بريدي موب
          </CardTitle>
        </CardHeader>
        <CardContent className="text-blue-700">
          <ul className="space-y-2 text-sm">
            <li>• بريدي موب هو خدمة محفظة رقمية من بريد الجزائر لتسهيل المدفوعات الإلكترونية</li>
            <li>• سيظهر رقم حساب بريدي موب للعملاء عند رفع الإيصالات</li>
            <li>• تأكد من صحة رقم الحساب واسم صاحب الحساب</li>
            <li>• يمكنك إضافة تعليمات خاصة للعملاء حول كيفية الدفع</li>
          </ul>
        </CardContent>
      </Card>

      {/* Settings Form */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              معلومات الحساب
            </CardTitle>
            <CardDescription>
              أدخل معلومات حساب بريدي موب الخاص بك
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="accountNumber">رقم حساب بريدي موب *</Label>
              <Input
                id="accountNumber"
                value={formData.accountNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, accountNumber: e.target.value }))}
                placeholder="أدخل رقم حساب بريدي موب"
                className="text-left"
                dir="ltr"
              />
              <p className="text-sm text-gray-500">
                رقم المحفظة الرقمية (عادة 10 أرقام)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountName">اسم صاحب الحساب *</Label>
              <Input
                id="accountName"
                value={formData.accountName}
                onChange={(e) => setFormData(prev => ({ ...prev, accountName: e.target.value }))}
                placeholder="أدخل اسم صاحب الحساب كما هو مسجل"
              />
              <p className="text-sm text-gray-500">
                الاسم كما هو مسجل في حساب بريدي موب
              </p>
            </div>

            <div className="flex items-center space-x-2 space-x-reverse">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
              <Label htmlFor="isActive" className="flex items-center gap-2">
                تفعيل بريدي موب
                {formData.isActive ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-red-600" />
                )}
              </Label>
            </div>
            <p className="text-sm text-gray-500">
              عند التفعيل، ستظهر معلومات بريدي موب للعملاء
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>تعليمات للعملاء</CardTitle>
            <CardDescription>
              إرشادات إضافية للعملاء حول كيفية الدفع
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="instructions">تعليمات الدفع (اختياري)</Label>
              <Textarea
                id="instructions"
                value={formData.instructions}
                onChange={(e) => setFormData(prev => ({ ...prev, instructions: e.target.value }))}
                placeholder="أضف تعليمات خاصة للعملاء مثل:
- أرسل المبلغ المطلوب إلى رقم بريدي موب
- ارفع صورة الإيصال بعد التحويل
- تأكد من كتابة رقم الطلب في البيان"
                rows={8}
                className="resize-none"
              />
              <p className="text-sm text-gray-500">
                ستظهر هذه التعليمات للعملاء مع معلومات الحساب
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Settings Display */}
      {settings && (
        <Card>
          <CardHeader>
            <CardTitle>الإعدادات الحالية</CardTitle>
            <CardDescription>
              معاينة الإعدادات المحفوظة حاليًا
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="text-sm font-medium text-gray-500">رقم الحساب</Label>
                <p className="text-lg font-mono">{settings.accountNumber}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">اسم صاحب الحساب</Label>
                <p className="text-lg">{settings.accountName}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">الحالة</Label>
                <div className="flex items-center gap-2 mt-1">
                  {settings.isActive ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3" />
                      مفعل
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm bg-red-100 text-red-800">
                      <AlertCircle className="h-3 w-3" />
                      معطل
                    </span>
                  )}
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">آخر تحديث</Label>
                <p className="text-sm">{new Date(settings.updatedAt).toLocaleDateString('ar-SA')}</p>
              </div>
            </div>
            
            {settings.instructions && (
              <div className="mt-4">
                <Label className="text-sm font-medium text-gray-500">تعليمات العملاء</Label>
                <div className="mt-1 p-3 bg-gray-50 rounded-lg">
                  <pre className="text-sm whitespace-pre-wrap font-sans">{settings.instructions}</pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSaveSettings} 
          disabled={isSaving}
          className="flex items-center gap-2"
          size="lg"
        >
          <Save className="h-4 w-4" />
          {isSaving ? "جاري الحفظ..." : "حفظ الإعدادات"}
        </Button>
      </div>

      {/* Preview Card */}
      {formData.accountNumber && formData.accountName && formData.isActive && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800">معاينة ما سيراه العملاء</CardTitle>
            <CardDescription className="text-green-700">
              هكذا ستظهر معلومات بريدي موب للعملاء
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-center gap-2 mb-3">
                <Wallet className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold">الدفع عبر بريدي موب</h3>
              </div>
              
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium">رقم الحساب: </span>
                  <span className="font-mono bg-gray-100 px-2 py-1 rounded">{formData.accountNumber}</span>
                </div>
                <div>
                  <span className="font-medium">اسم المستفيد: </span>
                  <span>{formData.accountName}</span>
                </div>
                
                {formData.instructions && (
                  <div className="mt-3 p-2 bg-blue-50 rounded text-xs">
                    <p className="font-medium text-blue-800 mb-1">تعليمات:</p>
                    <pre className="whitespace-pre-wrap font-sans text-blue-700">{formData.instructions}</pre>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
