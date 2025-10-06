import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function StoreNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">المتجر غير موجود</h2>
        <p className="text-gray-600 mb-8">
          عذراً، لم نتمكن من العثور على المتجر الذي تبحث عنه.
        </p>
        <Button asChild>
          <Link href="/">
            العودة إلى الصفحة الرئيسية
          </Link>
        </Button>
      </div>
    </div>
  )
} 