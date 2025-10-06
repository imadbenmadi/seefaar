"use client"

import React, { useState } from 'react'
import { useAuth } from '@/components/auth/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import ComponentPreview from '@/components/ai/ComponentPreview'

const defaultOriginals: Record<string, string> = {
  header: '<header className=\"sticky top-0 z-50 w-full border-b bg-white\">...</header>',
  hero: '<section className=\"py-12\">...</section>',
  categories: '<section className=\"py-12 bg-white\">...</section>',
  productCard: '<div className=\"bg-white rounded-lg overflow-hidden border border-gray-200 transition-all duration-300 hover:shadow-md relative\">...</div>',
  footer: '<footer className=\"bg-gray-900 text-white py-12\">...</footer>',
}

export default function AIDesignerPage() {
  const { currentStore } = useAuth()
  const [componentName, setComponentName] = useState<string>('header')
  const [prompt, setPrompt] = useState<string>('اجعل الخلفية داكنة مع نص أبيض')
  const [originalCode, setOriginalCode] = useState<string>(defaultOriginals.header)
  const [aiCode, setAiCode] = useState<string>('')
  const [versionId, setVersionId] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isGenerating, setIsGenerating] = useState<boolean>(false)
  const [previewWidth, setPreviewWidth] = useState<'mobile' | 'tablet' | 'desktop'>('desktop')
  const { toast } = useToast()

  const generate = async () => {
    if (!currentStore?.id) {
      toast({ variant: 'destructive', description: 'لا يمكن العثور على معلومات المتجر' })
      return
    }
    try {
      setIsLoading(true)
      const res = await fetch('/api/admin/ai-designer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ componentName, originalCode, prompt, storeId: currentStore.id }),
      })
      if (!res.ok) throw new Error('فشل إنشاء التصميم بالذكاء الاصطناعي')
      const data = await res.json()
      setAiCode(data.aiCode)
      setVersionId(data.version?.id)
      toast({ description: 'تم إنشاء النمط بنجاح' })
    } catch (e: any) {
      toast({ variant: 'destructive', description: e?.message || 'حدث خطأ' })
    } finally {
      setIsLoading(false)
    }
  }

  const approve = async (action: 'approve' | 'reject') => {
    if (!versionId) return
    try {
      setIsLoading(true)
      const res = await fetch('/api/admin/ai-designer/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: versionId, action, approvedById: currentStore?.id }),
      })
      if (!res.ok) throw new Error('فشل تحديث الحالة')
      toast({ description: action === 'approve' ? 'تم اعتماد التصميم' : 'تم رفض التصميم' })
    } catch (e: any) {
      toast({ variant: 'destructive', description: e?.message || 'حدث خطأ' })
    } finally {
      setIsLoading(false)
    }
  }

  const onComponentChange = (value: string) => {
    setComponentName(value)
    setOriginalCode(defaultOriginals[value as keyof typeof defaultOriginals] || '')
    setAiCode('')
    setVersionId('')
  }

    // Debounced live generation for smoother UX
  // Generates when prompt changes and is non-trivial
  React.useEffect(() => {
    const trimmed = prompt.trim()
    if (trimmed.length < 3 || !currentStore?.id) return
    const handler = setTimeout(async () => {
      try {
        setIsGenerating(true)
        const res = await fetch('/api/admin/ai-designer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ componentName, originalCode, prompt, storeId: currentStore.id }),
        })
        if (!res.ok) return
        const data = await res.json()
        setAiCode(data.aiCode)
        if (data.version?.id) setVersionId(data.version.id)
      } finally {
        setIsGenerating(false)
      }
    }, 600)
    return () => clearTimeout(handler)
  }, [prompt, componentName, originalCode, currentStore?.id])

  const suggestions: string[] = [
    'اجعل التصميم داكن مع نص أبيض',
    'أضف ظلال قوية وحدود ناعمة',
    'حواف دائرية أكبر وتصميم حديث',
    'ألوان خضراء هادئة',
    'تدرج لوني أزرق إلى بنفسجي',
  ]

  const appendSuggestion = (s: string) => {
    setPrompt((p) => (p.includes(s) ? p : (p ? p + ' — ' + s : s)))
  }

  const DeviceToolbar = () => (
    <div className="flex items-center gap-2">
      <button
        className={`px-2 py-1 rounded border text-xs ${previewWidth === 'mobile' ? 'bg-gray-100 border-gray-300' : 'border-transparent hover:border-gray-200'}`}
        onClick={() => setPreviewWidth('mobile')}
      >
        موبايل
      </button>
      <button
        className={`px-2 py-1 rounded border text-xs ${previewWidth === 'tablet' ? 'bg-gray-100 border-gray-300' : 'border-transparent hover:border-gray-200'}`}
        onClick={() => setPreviewWidth('tablet')}
      >
        تابلت
      </button>
      <button
        className={`px-2 py-1 rounded border text-xs ${previewWidth === 'desktop' ? 'bg-gray-100 border-gray-300' : 'border-transparent hover:border-gray-200'}`}
        onClick={() => setPreviewWidth('desktop')}
      >
        سطح مكتب
      </button>
    </div>
  )

  const BeforePreview = () => {
    switch (componentName) {
      case 'hero':
        return (
          <section className="py-12 bg-orange-500/10">
            <div className="container mx-auto px-4 text-center">
              <h2 className="text-3xl font-bold mb-2">عنوان جذاب</h2>
              <p className="text-gray-600 mb-6">وصف قصير للقسم الرئيسي</p>
              <button className="px-6 py-2 rounded-lg bg-orange-500 text-white">CTA</button>
            </div>
          </section>
        )
      case 'categories':
        return (
          <section className="py-8 bg-white">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-lg border p-4 text-center">
                  <div className="w-14 h-14 bg-gray-200 rounded-full mx-auto mb-2" />
                  <div className="text-sm font-medium">فئة</div>
                </div>
              ))}
            </div>
          </section>
        )
      case 'productCard':
        return (
          <div className="bg-white rounded-lg overflow-hidden border border-gray-200">
            <div className="aspect-square bg-gray-100" />
            <div className="p-3">
              <div className="text-xs text-gray-500">علامة تجارية</div>
              <div className="font-medium text-sm">اسم المنتج</div>
              <div className="text-sm font-bold mt-1">150,000 DA</div>
            </div>
          </div>
        )
      case 'footer':
        return (
          <footer className="bg-gray-900 text-white p-6">
            <div className="text-sm">نص التذييل</div>
          </footer>
        )
      default:
        return (
          <header className="sticky top-0 z-40 border-b bg-white">
            <div className="container mx-auto px-4 py-3 flex items-center justify-between">
              <div className="font-bold">Logo</div>
              <nav className="hidden md:flex gap-6 text-sm text-gray-700">
                <a href="#">الرئيسية</a>
                <a href="#">المنتجات</a>
                <a href="#">الفئات</a>
              </nav>
            </div>
          </header>
        )
    }
  }

  if (!currentStore) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p className="text-gray-500">جاري تحميل معلومات المتجر...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>المصمم الذكي (Gemini)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">المكون</label>
              <Select value={componentName} onValueChange={onComponentChange}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر المكون" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="header">Header</SelectItem>
                  <SelectItem value="hero">Hero</SelectItem>
                  <SelectItem value="categories">Categories</SelectItem>
                  <SelectItem value="productCard">Product Card</SelectItem>
                  <SelectItem value="footer">Footer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium">الوصف (Prompt)</label>
              <Textarea rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">الكود الأصلي (للاستخراج فقط)</label>
            <Input value={originalCode} onChange={(e) => setOriginalCode(e.target.value)} />
          </div>

          <div className="flex gap-2">
            <Button onClick={generate} disabled={isLoading}>
              {isLoading ? 'جاري التوليد...' : 'توليد النمط'}
            </Button>
            <Button variant="outline" onClick={() => approve('approve')} disabled={!versionId || isLoading}>
              اعتماد
            </Button>
            <Button variant="destructive" onClick={() => approve('reject')} disabled={!versionId || isLoading}>
              رفض
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>المعاينة المباشرة</CardTitle>
          <DeviceToolbar />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                className="text-xs px-2 py-1 rounded-full border hover:bg-gray-50"
                onClick={() => appendSuggestion(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="rounded-lg border bg-white overflow-hidden">
            <div
              className={
                previewWidth === 'mobile'
                  ? 'mx-auto w-[375px]'
                  : previewWidth === 'tablet'
                  ? 'mx-auto w-[768px]'
                  : 'w-full'
              }
            >
              <div className={`relative ${isGenerating ? 'opacity-60' : ''}`}>
                {/* Exact live site preview via iframe using ComponentLoader override */}
                <iframe
                  key={`${componentName}-${previewWidth}`}
                  title="live-preview"
                  className="w-full h-[520px] bg-white"
                  src={`${currentStore?.subdomain ? `/store/${currentStore.subdomain}` : '/'}${
                    aiCode
                      ? `?aiPreview=1&aiComponent=${encodeURIComponent(componentName)}&aiCode=${encodeURIComponent(aiCode)}`
                      : ''
                  }`}
                  sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"
                  referrerPolicy="no-referrer"
                />
                {isGenerating && (
                  <div className="absolute inset-0 grid place-items-center">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                      <span>تحديث المعاينة...</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="text-sm">
            <div className="text-gray-600">النتيجة (className):</div>
            <code className="block bg-gray-100 p-2 rounded mt-1 overflow-x-auto min-h-[40px]">{aiCode}</code>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


