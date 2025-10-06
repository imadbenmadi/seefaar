import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CheckCircle } from "lucide-react"

export default function OrderConfirmationPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-lg">
        <div className="text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
          <h2 className="mt-6 text-3xl font-bold text-gray-900">شكراً لك على طلبك!</h2>
          <p className="mt-2 text-sm text-gray-600">
            تم تأكيد طلبك بنجاح. سنرسل لك بريداً إلكترونياً يحتوي على تفاصيل طلبك قريباً.
          </p>
        </div>

        <div className="mt-8 space-y-4">
          <Button asChild className="w-full">
            <Link href="/">مواصلة التسوق</Link>
          </Button>
          <Button variant="outline" asChild className="w-full">
            <Link href="/orders">عرض الطلبات</Link>
          </Button>
        </div>
      </div>
    </div>
  )
} 