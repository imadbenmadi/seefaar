"use client"

import { useEffect, useState, useMemo } from "react"
import { useAuth } from "@/components/auth/AuthContext"
import GuestCheckoutForm from "@/components/guest-checkout-form"
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"
import { useCartStore } from "@/store/cart-store"
import { formatCurrency } from "@/lib/utils"

export default function CheckoutPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const { items, getTotalAmount } = useCartStore()

  // Determine affiliate ID if user is logged in and is an affiliate
  const affiliateId = user && user.isAffiliate ? user.userId : undefined

  useEffect(() => {
    if (items.length === 0) {
      toast({
        title: "سلة التسوق فارغة",
        description: "الرجاء إضافة منتجات إلى سلة التسوق قبل المتابعة إلى الدفع.",
        variant: "destructive",
      })
      router.push("/")
    }
  }, [items.length, router, toast])

  if (items.length === 0) {
    return null
  }

  // Prepare items for the form/API (only essential fields)
  const checkoutItems = items.map(item => ({
    productId: item.productId,
    quantity: item.quantity,
    price: item.price
  }));

  return (
    <div className="container mx-auto px-4 py-8" dir="rtl">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">الدفع</h1>
        
        {/* Order Summary */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">ملخص الطلب</h2>
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-medium">{item.name}</h3>
                    <p className="text-sm text-gray-500">الكمية: {item.quantity}</p>
                  </div>
                </div>
                <p className="font-medium">{item.price * item.quantity} دج</p>
              </div>
            ))}
            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium">المجموع:</span>
                <span className="text-lg font-medium">{getTotalAmount()} دج</span>
              </div>
            </div>
          </div>
        </div>

        {/* Checkout Form */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">معلومات الشحن</h2>
          {user ? (
            <div>
              <p className="text-gray-600 mb-4">
                أنت مسجل الدخول كـ {user.email}. سيتم ربط طلبك بحسابك.
              </p>
              <GuestCheckoutForm
                items={checkoutItems}
                totalAmount={getTotalAmount()}
                affiliateId={affiliateId}
              />
            </div>
          ) : (
            <div>
              <p className="text-gray-600 mb-4">
                أنت تقوم بالدفع كزائر. الرجاء ملء معلوماتك أدناه.
              </p>
              <GuestCheckoutForm
                items={checkoutItems}
                totalAmount={getTotalAmount()}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 