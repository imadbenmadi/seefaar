"use client"

import { useState, useEffect } from 'react'
import { useStore } from '@/components/providers/StoreContext'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle } from 'lucide-react'

interface ComponentLoaderProps {
  componentName: string
  storeId?: string
  fallbackComponent: React.ReactNode
  children?: React.ReactNode
}

interface ComponentVersion {
  id: string
  componentName: string
  aiCode: string
  status: string
  approvedAt: string
}

export default function ComponentLoader({ 
  componentName, 
  storeId, 
  fallbackComponent,
  children 
}: ComponentLoaderProps) {
  const [component, setComponent] = useState<React.ReactNode | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { store } = useStore()

  useEffect(() => {
    const loadComponent = async () => {
      setIsLoading(true)
      setError(null)
      
      try {
        const effectiveStoreId = storeId || store?.id
        // Preview override via URL params for exact live preview in iframe
        if (typeof window !== 'undefined') {
          const params = new URLSearchParams(window.location.search)
          const aiPreview = params.get('aiPreview')
          const aiComponent = params.get('aiComponent')
          const aiCodeParam = params.get('aiCode')
          if (
            aiPreview === '1' &&
            aiComponent && aiComponent.toLowerCase() === componentName.toLowerCase() &&
            aiCodeParam
          ) {
            const decoded = decodeURIComponent(aiCodeParam)
            const renderedComponent = await renderSavedComponent(decoded, componentName)
            setComponent(renderedComponent)
            setIsLoading(false)
            return
          }
        }

        // Try to load the latest approved component
        const response = await fetch(`/api/admin/ai-designer/apply?componentName=${componentName}&storeId=${effectiveStoreId || ''}`)
        
        if (!response.ok) {
          throw new Error('Failed to load component')
        }

        const { component: savedComponent } = await response.json()
        
        if (savedComponent && savedComponent.status === 'approved') {
          // Render the saved component
          const renderedComponent = await renderSavedComponent(savedComponent.aiCode, componentName)
          setComponent(renderedComponent)
        } else {
          // Use fallback component
          setComponent(fallbackComponent)
        }
      } catch (err) {
        console.error('Error loading component:', err)
        setError(err instanceof Error ? err.message : 'Failed to load component')
        setComponent(fallbackComponent)
      } finally {
        setIsLoading(false)
      }
    }

    loadComponent()
  }, [componentName, storeId, store?.id, fallbackComponent])

  const renderSavedComponent = async (aiCode: string, componentName: string) => {
    // For now, we'll use a simpler approach that creates a preview based on the AI code
    // This is safer than trying to execute the code dynamically
    
    // Parse the AI code to extract styling and structure hints
    const codeLower = aiCode.toLowerCase()
    
    // Create a preview based on the code content
    return createPreviewFromCode(aiCode, componentName, codeLower)
  }

  const createPreviewFromCode = (aiCode: string, componentName: string, codeLower: string) => {
    // Extract styling hints from the AI code
    const hasDarkTheme = codeLower.includes('bg-gray-900') || codeLower.includes('bg-gray-800')
    const hasLightTheme = codeLower.includes('bg-gray-100') || codeLower.includes('bg-white')
    const hasGreenTheme = codeLower.includes('bg-green') || codeLower.includes('text-green')
    const hasShadow = codeLower.includes('shadow')
    const hasRounded = codeLower.includes('rounded')
    const hasSocialIcons = codeLower.includes('social')
    const hasLogo = codeLower.includes('logo')
    const hasHover = codeLower.includes('hover')
    const hasTransition = codeLower.includes('transition')
    
    switch (componentName.toLowerCase()) {
      case 'footer':
      case 'pagefooter':
      case 'تذييل الصفحة':
        return createFooterPreview(aiCode, { hasDarkTheme, hasLightTheme, hasGreenTheme, hasShadow, hasRounded, hasSocialIcons, hasLogo })
      
      case 'header':
      case 'pageheader':
      case 'رأس الصفحة':
        return createHeaderPreview(aiCode, { hasDarkTheme, hasLightTheme, hasGreenTheme, hasShadow, hasRounded, hasLogo, hasHover, hasTransition })
      
      case 'productcard':
      case 'product-card':
      case 'بطاقة المنتج':
        return createProductCardPreview(aiCode, { hasDarkTheme, hasLightTheme, hasGreenTheme, hasShadow, hasRounded, hasHover, hasTransition })
      
      case 'categorycard':
      case 'category-card':
      case 'بطاقة الفئة':
        return createCategoryCardPreview(aiCode, { hasDarkTheme, hasLightTheme, hasGreenTheme, hasShadow, hasRounded, hasHover, hasTransition })
      
      case 'hero':
      case 'hero-section':
      case 'القسم الرئيسي':
        return createHeroPreview(aiCode, { hasDarkTheme, hasLightTheme, hasGreenTheme, hasShadow, hasRounded, hasHover, hasTransition })
      
      case 'categories':
      case 'category':
      case 'الفئات':
        return createCategoriesPreview(aiCode, { hasDarkTheme, hasLightTheme, hasGreenTheme, hasShadow, hasRounded, hasHover, hasTransition })
      
      default:
        return createGenericPreview(aiCode)
    }
  }

  const createFooterPreview = (aiCode: string, hints: { hasDarkTheme: boolean, hasLightTheme: boolean, hasGreenTheme: boolean, hasShadow: boolean, hasRounded: boolean, hasSocialIcons: boolean, hasLogo: boolean }) => {
    const bgColor = hints.hasDarkTheme ? 'bg-gray-900' : hints.hasLightTheme ? 'bg-gray-100' : 'bg-gray-800'
    const textColor = hints.hasDarkTheme ? 'text-white' : 'text-gray-300'
    
    return (
      <footer className={`${bgColor} ${textColor} py-8`}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Logo Section */}
            {hints.hasLogo && (
              <div className="col-span-1 md:col-span-2">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="w-8 h-8 rounded bg-blue-500 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">L</span>
                  </div>
                  <span className="text-xl font-bold">متجر تجريبي</span>
                </div>
                <p className="text-sm opacity-75">
                  اكتشف منتجات رائعة بأسعار لا تُقاوم
                </p>
              </div>
            )}
            
            {/* Links */}
            <div className="col-span-1">
              <h3 className="font-semibold mb-4">المنتجات</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:underline">المنتجات الجديدة</a></li>
                <li><a href="#" className="hover:underline">العروض الخاصة</a></li>
                <li><a href="#" className="hover:underline">الأكثر مبيعاً</a></li>
              </ul>
            </div>
            
            <div className="col-span-1">
              <h3 className="font-semibold mb-4">خدمة العملاء</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:underline">الشحن والإرجاع</a></li>
                <li><a href="#" className="hover:underline">اتصل بنا</a></li>
                <li><a href="#" className="hover:underline">الأسئلة الشائعة</a></li>
              </ul>
            </div>
          </div>
          
          {/* Social Media Icons */}
          {hints.hasSocialIcons && (
            <div className="border-t border-gray-700 mt-8 pt-8">
              <div className="flex items-center justify-between">
                <p className="text-sm opacity-75">© 2024 متجر تجريبي. جميع الحقوق محفوظة.</p>
                <div className="flex space-x-4">
                  <a href="#" className="text-gray-400 hover:text-blue-500 transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                    </svg>
                  </a>
                  <a href="#" className="text-gray-400 hover:text-blue-600 transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                    </svg>
                  </a>
                  <a href="#" className="text-gray-400 hover:text-pink-500 transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.746-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24.009c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001 12.017.001z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </footer>
    )
  }

  const createHeaderPreview = (aiCode: string, hints: { hasDarkTheme: boolean, hasLightTheme: boolean, hasGreenTheme: boolean, hasShadow: boolean, hasRounded: boolean, hasLogo: boolean, hasHover: boolean, hasTransition: boolean }) => {
    const bgColor = hints.hasDarkTheme ? 'bg-gray-900' : 'bg-white'
    const textColor = hints.hasDarkTheme ? 'text-white' : 'text-gray-900'
    const borderColor = hints.hasDarkTheme ? 'border-gray-700' : 'border-gray-200'
    const shadowClass = hints.hasShadow ? 'shadow-md' : ''
    const transitionClass = hints.hasTransition ? 'transition-all duration-200' : ''
    
    return (
      <header className={`${bgColor} ${textColor} border-b ${borderColor} sticky top-0 z-50 ${shadowClass} ${transitionClass}`}>
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {hints.hasLogo && (
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded bg-blue-500 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">L</span>
                </div>
                <span className="text-xl font-bold">متجر تجريبي</span>
              </div>
            )}
            
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#" className={`hover:underline ${hints.hasHover ? 'hover:text-blue-600' : ''}`}>المنتجات</a>
              <a href="#" className={`hover:underline ${hints.hasHover ? 'hover:text-blue-600' : ''}`}>الفئات</a>
              <a href="#" className={`hover:underline ${hints.hasHover ? 'hover:text-blue-600' : ''}`}>العروض</a>
              <a href="#" className={`hover:underline ${hints.hasHover ? 'hover:text-blue-600' : ''}`}>اتصل بنا</a>
            </nav>
            
            <div className="flex items-center space-x-4">
              <button className="p-2 hover:bg-gray-100 rounded-full">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-full">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>
    )
  }

  const createProductCardPreview = (aiCode: string, hints: { hasDarkTheme: boolean, hasLightTheme: boolean, hasGreenTheme: boolean, hasShadow: boolean, hasRounded: boolean, hasHover: boolean, hasTransition: boolean }) => {
    const bgColor = hints.hasLightTheme ? 'bg-white' : 'bg-gray-100'
    const roundedClass = hints.hasRounded ? 'rounded-xl' : 'rounded-lg'
    const shadowClass = hints.hasShadow ? 'shadow-lg' : 'shadow-md'
    const colorClass = hints.hasGreenTheme ? 'bg-green-500' : 'bg-blue-500'
    const hoverClass = hints.hasHover ? 'hover:shadow-xl hover:scale-105' : 'hover:shadow-md'
    const transitionClass = hints.hasTransition ? 'transition-all duration-300' : ''
    
    return (
      <div className={`${bgColor} ${roundedClass} overflow-hidden border border-gray-200 ${shadowClass} ${hoverClass} ${transitionClass} relative`}>
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
          <span className="bg-green-500 text-white text-xs px-2 py-1 rounded">جديد</span>
          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">-20%</span>
        </div>
        <div className="pt-4 px-4 pb-2">
          <div className="aspect-square relative overflow-hidden rounded-md bg-gray-100">
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-500">صورة المنتج</span>
            </div>
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-gray-500 mb-1">علامة تجارية</div>
          <h3 className="font-medium text-gray-900 mb-1 line-clamp-2 hover:text-orange-500 transition-colors text-sm">
            منتج تجريبي مع اسم طويل للاختبار
          </h3>
          <div className="flex items-center justify-between">
            <span className="font-bold text-gray-900 text-sm">150,000 DA</span>
            <span className="text-xs text-green-600 mr-2">متوفر</span>
          </div>
          <div className="flex gap-2 mt-3">
            <button className={`flex-1 text-white text-xs hover:opacity-90 py-2 rounded ${colorClass}`}>
              إضافة للسلة
            </button>
            <button className="flex-1 text-white text-xs hover:opacity-90 py-2 rounded bg-purple-500">
              شراء الآن
            </button>
          </div>
        </div>
      </div>
    )
  }

  const createCategoryCardPreview = (aiCode: string, hints: { hasDarkTheme: boolean, hasLightTheme: boolean, hasGreenTheme: boolean, hasShadow: boolean, hasRounded: boolean, hasHover: boolean, hasTransition: boolean }) => {
    const bgColor = hints.hasLightTheme ? 'bg-white' : 'bg-gray-50'
    const roundedClass = hints.hasRounded ? 'rounded-xl' : 'rounded-lg'
    const shadowClass = hints.hasShadow ? 'shadow-lg' : 'shadow-md'
    const hoverClass = hints.hasHover ? 'hover:shadow-xl hover:scale-105' : 'hover:shadow-lg'
    const transitionClass = hints.hasTransition ? 'transition-all duration-300' : ''
    
    return (
      <div className={`block ${bgColor} ${roundedClass} overflow-hidden border border-gray-100 ${shadowClass} ${hoverClass} ${transitionClass} group`}>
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

  // Extract richer color hints from saved code
  const extractColor = (code: string): { bgClass?: string; gradientClass?: string; hex?: string; prefersPrimary?: boolean } => {
    const lower = code.toLowerCase()
    // Tailwind bg-xxx-yyy
    const bgMatch = lower.match(/bg-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(100|200|300|400|500|600|700|800|900)/)
    if (bgMatch) {
      return { bgClass: `bg-${bgMatch[1]}-${bgMatch[2]}` }
    }
    // Gradients
    const fromMatch = lower.match(/from-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(100|200|300|400|500|600|700|800|900)/)
    const toMatch = lower.match(/to-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(100|200|300|400|500|600|700|800|900)/)
    if (fromMatch && toMatch) {
      return { gradientClass: `bg-gradient-to-r from-${fromMatch[1]}-${fromMatch[2]} to-${toMatch[1]}-${toMatch[2]}` }
    }
    // Inline style backgroundColor: '#xxxxxx' or rgb/rgba
    const hexMatch = code.match(/backgroundColor\s*:\s*['\"](#[0-9a-fA-F]{3,8})['\"]/)
    if (hexMatch) {
      return { hex: hexMatch[1] }
    }
    const cssHexMatch = code.match(/style=\{\{[^}]*background(Color)?\s*:\s*['\"](#[0-9a-fA-F]{3,8})['\"][^}]*\}\}/)
    if (cssHexMatch) {
      return { hex: cssHexMatch[2] }
    }
    // If code references primaryColor, prefer using it over default orange
    if (lower.includes('primarycolor')) {
      return { prefersPrimary: true }
    }
    return {}
  }

  const createHeroPreview = (aiCode: string, _hints: { hasDarkTheme: boolean, hasLightTheme: boolean, hasGreenTheme: boolean, hasShadow: boolean, hasRounded: boolean, hasHover: boolean, hasTransition: boolean }) => {
    const color = extractColor(aiCode)
    const hasGradient = !!color.gradientClass
    const bgClass = color.bgClass || color.gradientClass || (color.prefersPrimary ? 'bg-indigo-600' : 'bg-orange-500')
    const sectionClass = `py-12 ${bgClass} ${hasGradient ? '' : ''}`
    const sectionStyle = color.hex ? { backgroundColor: color.hex + (color.hex.length === 4 || color.hex.length === 7 ? '10' : '') } : undefined

    return (
      <section className={sectionClass} style={sectionStyle as React.CSSProperties}>
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            مرحباً بك في متجر تجريبي
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            اكتشف منتجات رائعة بأسعار لا تُقاوم
          </p>
          <button className={`px-8 py-3 rounded-lg text-white font-semibold hover:opacity-90 transition-opacity ${color.gradientClass ? '' : bgClass}`} style={color.hex ? { backgroundColor: color.hex } : undefined}>
            تسوق الآن
            <svg className="ml-2 w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      </section>
    )
  }

  const createCategoriesPreview = (aiCode: string, hints: { hasDarkTheme: boolean, hasLightTheme: boolean, hasGreenTheme: boolean, hasShadow: boolean, hasRounded: boolean, hasHover: boolean, hasTransition: boolean }) => {
    const isGrid = aiCode.toLowerCase().includes('grid')
    const hasImages = aiCode.toLowerCase().includes('images')
    const bgColor = hints.hasLightTheme ? 'bg-white' : 'bg-gray-50'
    const shadowClass = hints.hasShadow ? 'shadow-lg' : 'shadow-md'
    const hoverClass = hints.hasHover ? 'hover:shadow-xl' : 'hover:shadow-lg'
    const transitionClass = hints.hasTransition ? 'transition-all duration-300' : ''
    
    return (
      <section className={`py-12 ${bgColor}`}>
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">الفئات</h2>
          <div className={`grid ${isGrid ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-3'} gap-6`}>
            {['الإلكترونيات', 'الملابس', 'المنزل', 'الرياضة'].map((category, index) => (
              <div key={index} className={`${bgColor} rounded-lg p-6 text-center ${shadowClass} ${hoverClass} ${transitionClass}`}>
                {hasImages && (
                  <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-gray-500 text-2xl">{category[0]}</span>
                  </div>
                )}
                <h3 className="font-semibold text-gray-900">{category}</h3>
                <p className="text-sm text-gray-600 mt-2">اكتشف منتجات {category}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  const createGenericPreview = (aiCode: string) => {
    return (
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <p className="text-blue-800">تم إنشاء المكون بنجاح</p>
        <p className="text-sm text-blue-600 mt-1">يمكنك مراجعة الكود أعلاه</p>
      </div>
    )
  }

  const getSampleProps = (componentName: string) => {
    // Common props for different component types
    const baseProps = {
      className: '',
      style: {},
    }
    
    switch (componentName.toLowerCase()) {
      case 'header':
        return {
          ...baseProps,
          storeName: 'متجر تجريبي',
          primaryColor: '#7c3aed',
          categories: ['المنتجات', 'الفئات', 'العروض'],
        }
      
      case 'footer':
        return {
          ...baseProps,
          storeName: 'متجر تجريبي',
          links: {
            products: 'المنتجات',
            categories: 'الفئات',
            shipping: 'الشحن والإرجاع',
            contact: 'اتصل بنا',
          },
        }
      
      case 'productcard':
        return {
          ...baseProps,
          product: {
            id: '1',
            name: 'منتج تجريبي',
            price: 150000,
            image: '/placeholder.jpg',
            brand: 'علامة تجارية',
            discount: 20,
            isNew: true,
          },
          primaryColor: '#7c3aed',
          secondaryColor: '#a855f7',
        }
      
      case 'hero':
        return {
          ...baseProps,
          storeName: 'متجر تجريبي',
          description: 'اكتشف منتجات رائعة بأسعار لا تُقاوم',
          primaryColor: '#7c3aed',
        }
      
      default:
        return baseProps
    }
  }

  if (isLoading) {
    return <div className="animate-pulse">{fallbackComponent}</div>
  }

  if (error) {
    console.error('ComponentLoader error:', error)
    return <>{fallbackComponent}</>
  }

  return <>{component || fallbackComponent}</>
}
