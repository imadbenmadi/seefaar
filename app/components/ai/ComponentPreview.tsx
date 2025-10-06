"use client"

import { useState, useEffect } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, Eye, Code, Layers } from 'lucide-react'

interface ComponentPreviewProps {
  aiCode: string
  componentName: string
  prompt: string
}

export default function ComponentPreview({ aiCode, componentName, prompt }: ComponentPreviewProps) {
  const [previewComponent, setPreviewComponent] = useState<React.ReactNode | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'preview' | 'code' | 'structure'>('preview')

  useEffect(() => {
    const renderComponent = async () => {
      setIsLoading(true)
      setError(null)
      
      try {
        const component = renderFromTailwindHints(componentName, prompt, aiCode)
        setPreviewComponent(component)
      } catch (err) {
        console.error('Component preview error:', err)
        setError(err instanceof Error ? err.message : 'Failed to render component')
      } finally {
        setIsLoading(false)
      }
    }

    renderComponent()
  }, [aiCode, componentName, prompt])

  const extractColor = (code: string): { bg?: string; gradient?: { from: string; to: string } } => {
    const bgMatch = code.match(/bg-([a-z]+)-(\d{2,3})/)
    const fromMatch = code.match(/from-([a-z]+)-(\d{2,3})/)
    const toMatch = code.match(/to-([a-z]+)-(\d{2,3})/)
    if (fromMatch && toMatch) {
      return { gradient: { from: `${fromMatch[1]}-${fromMatch[2]}`, to: `${toMatch[1]}-${toMatch[2]}` } }
    }
    if (bgMatch) {
      return { bg: `${bgMatch[1]}-${bgMatch[2]}` }
    }
    // Heuristic: detect orange code
    if (code.includes('#f97316')) return { bg: 'orange-500' }
    return {}
  }

  const vaguePrompt = (p: string) => {
    const t = p.trim().toLowerCase()
    return t.length < 6 || ['change', 'change design', 'غير', 'بدل', 'بدّل', 'تغيير التصميم'].some(k => t.includes(k))
  }

  const renderFromTailwindHints = (componentName: string, prompt: string, aiCode: string) => {
    const colorHints = extractColor(aiCode)
    const isGradient = !!colorHints.gradient
    const bgClass = colorHints.bg ? `bg-${colorHints.bg}` : ''
    const gradientClass = isGradient ? `bg-gradient-to-r from-${colorHints.gradient!.from} to-${colorHints.gradient!.to}` : ''

    // If prompt is vague and code has no color hints, pick a modern palette (not orange)
    const fallbackPalettes = ['indigo-600', 'emerald-600', 'cyan-600', 'violet-600', 'rose-600']
    const randomPalette = fallbackPalettes[Math.floor(Date.now() / 1000) % fallbackPalettes.length]
    const effectiveBg = gradientClass || (bgClass || (vaguePrompt(prompt) ? `bg-${randomPalette}` : 'bg-orange-500'))

    switch (componentName.toLowerCase()) {
      case 'hero':
      case 'hero-section':
      case 'القسم الرئيسي': {
        const container = `${effectiveBg} ${isGradient ? '' : 'bg-opacity-10'} py-12`
        const cta = `${effectiveBg} text-white hover:opacity-90 transition-opacity px-8 py-3 rounded-xl shadow-md`
        return (
          <section className={container}>
            <div className="container mx-auto px-4 text-center">
              <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-4">
                مرحباً بك في متجر تجريبي
              </h2>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                اكتشف منتجات رائعة بأسعار لا تُقاوم
              </p>
              <button className={cta} aria-label="تسوق الآن">
                تسوق الآن
                <svg className="ml-2 w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
            </div>
          </section>
        )
      }
      case 'productcard':
      case 'product-card':
      case 'بطاقة المنتج': {
        const badge = 'text-white text-[10px] px-2 py-1 rounded-full'
        const cardBg = 'bg-white rounded-xl overflow-hidden border border-gray-200 hover:shadow-lg transition-all duration-300'
        return (
          <div className={`${cardBg}`}>
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
              <span className={`${badge} bg-green-600`}>جديد</span>
              <span className={`${badge} bg-red-600`}>-20%</span>
            </div>
            <div className="pt-4 px-4 pb-2">
              <div className="aspect-square relative overflow-hidden rounded-lg bg-gray-100">
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-500">صورة المنتج</span>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs text-gray-500 mb-1">علامة تجارية</div>
              <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 hover:text-orange-500 transition-colors text-sm">
                منتج تجريبي مع اسم طويل للاختبار
              </h3>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 text-sm">150,000 DA</span>
                <span className="text-xs text-green-600 mr-2">متوفر</span>
              </div>
              <div className="flex gap-2 mt-3">
                <button className={`flex-1 text-white text-xs hover:opacity-90 py-2 rounded-lg ${effectiveBg}`}>إضافة للسلة</button>
                <button className="flex-1 text-white text-xs hover:opacity-90 py-2 rounded-lg bg-purple-600">شراء الآن</button>
              </div>
            </div>
          </div>
        )
      }
      case 'categorycard':
      case 'category-card':
      case 'بطاقة الفئة': {
        return (
          <div className="block bg-white rounded-xl overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-lg hover:border-gray-200 group">
            <div className="p-3 sm:p-4 md:p-6 text-center h-full flex flex-col justify-center">
              <div className="relative mx-auto mb-3 sm:mb-4 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28">
                <div className="bg-blue-50 rounded-full w-full h-full p-2 sm:p-3 transition-transform group-hover:scale-105 duration-300">
                  <div className="relative w-full h-full rounded-full overflow-hidden">
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <span className="text-gray-500 text-sm">صورة</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-gray-900 text-xs sm:text-sm md:text-base leading-tight line-clamp-2">
                  الإلكترونيات
                </h3>
                <p className="text-xs text-gray-600 font-medium">12</p>
              </div>
            </div>
          </div>
        )
      }
      case 'categories':
      case 'category':
      case 'الفئات': {
        return (
          <section className="py-12 bg-white">
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-gray-900">تسوق حسب الفئة</h2>
                <a href="#" className="text-sm font-medium hover:underline text-indigo-600">
                  عرض الكل
                </a>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {['الإلكترونيات', 'الأزياء', 'المنزل', 'الكتب', 'الرياضة', 'أخرى'].map((category, index) => (
                  <div key={index} className="text-center">
                    <div className="w-16 h-16 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-2" />
                    <p className="text-sm font-medium">{category}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )
      }
      case 'header':
      case 'pageheader':
      case 'رأس الصفحة': {
        const headerBg = effectiveBg.includes('bg-') ? 'bg-white' : 'bg-white'
        const border = 'border-b border-gray-200'
        return (
          <header className={`${headerBg} ${border} sticky top-0 z-40`}>
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg ${effectiveBg} text-white flex items-center justify-center font-bold`}>L</div>
                  <span className="text-xl font-bold">متجر تجريبي</span>
                </div>
                <nav className="hidden md:flex items-center gap-6 text-sm text-gray-700">
                  <a href="#" className="hover:text-gray-900">المنتجات</a>
                  <a href="#" className="hover:text-gray-900">الفئات</a>
                  <a href="#" className="hover:text-gray-900">العروض</a>
                  <a href="#" className="hover:text-gray-900">اتصل بنا</a>
                </nav>
              </div>
            </div>
          </header>
        )
      }
      default:
        return (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-blue-800">تم إنشاء المكون بنجاح</p>
            <p className="text-sm text-blue-600 mt-1">يمكنك مراجعة الكود أعلاه</p>
          </div>
        )
    }
  }

  const renderCodeView = () => (
    <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-x-auto">
      <div className="mb-2 text-gray-400">// Generated Component Code</div>
      <div className="space-y-2">
        <div>&lt;div className="{aiCode}"&gt;</div>
        <div className="ml-4">
          <div>&lt;!-- Component content --&gt;</div>
          <div>&lt;!-- Nested components --&gt;</div>
        </div>
        <div>&lt;/div&gt;</div>
      </div>
    </div>
  )

  const renderStructureView = () => {
    const componentStructures = {
      header: {
        name: "Header Component",
        structure: [
          "Logo Section",
          "Search Bar", 
          "Navigation Menu",
          "User Actions",
          "Categories Dropdown"
        ]
      },
      productCard: {
        name: "Product Card Component",
        structure: [
          "Product Badges",
          "Quick Actions",
          "Product Image",
          "Product Info",
          "Rating Stars",
          "Price Section",
          "Action Buttons"
        ]
      },
      categoryCard: {
        name: "Category Card Component",
        structure: [
          "Category Image",
          "Category Info"
        ]
      },
      hero: {
        name: "Hero Section Component",
        structure: [
          "Hero Content",
          "Hero Title",
          "Hero Description",
          "Hero CTA"
        ]
      }
    }

    const structure = componentStructures[componentName.toLowerCase() as keyof typeof componentStructures]
    
    if (!structure) return <div className="text-gray-500">No structure available</div>

    return (
      <div className="space-y-3">
        <h4 className="font-semibold text-gray-800">{structure.name}</h4>
        <div className="space-y-2">
          {structure.structure.map((item, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-700">{item}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="border rounded-lg p-4 bg-white min-h-[200px] flex items-center justify-center">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">جاري تحميل المعاينة...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="border rounded-lg p-4 bg-white min-h-[200px]">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <span>تعذر عرض المعاينة</span>
              <button
                onClick={() => window.location.reload()}
                className="text-sm underline hover:no-underline"
              >
                إعادة المحاولة
              </button>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="border rounded-lg p-4 bg-white min-h-[200px]">
      <div className="flex items-center justify-between mb-4">
        <h6 className="font-medium text-sm">معاينة مباشرة:</h6>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('preview')}
            className={`p-1 rounded ${viewMode === 'preview' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('structure')}
            className={`p-1 rounded ${viewMode === 'structure' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Layers className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('code')}
            className={`p-1 rounded ${viewMode === 'code' ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Code className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="border rounded-lg p-4 bg-gray-50 overflow-auto max-h-[400px]">
        {viewMode === 'preview' && previewComponent}
        {viewMode === 'code' && renderCodeView()}
        {viewMode === 'structure' && renderStructureView()}
      </div>
    </div>
  )
}
