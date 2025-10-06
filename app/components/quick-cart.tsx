"use client"

import { ShoppingCart, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useCartStore } from "@/store/cart-store"

interface QuickCartProps {
  onClose: () => void
}

export default function QuickCart({ onClose }: QuickCartProps) {
  const { items, getTotalAmount } = useCartStore()

  return (
    <div className="fixed top-16 right-4 z-50 w-80 bg-white rounded-lg shadow-lg">
      <div className="p-4">
        {items.length === 0 ? (
          <div className="text-center py-8">
            <ShoppingCart className="h-12 w-12 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">سلة التسوق فارغة</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center gap-3">
                <div className="h-16 w-16 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={64}
                    height={64}
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium truncate">{item.name}</h4>
                  <p className="text-xs text-gray-500">{item.quantity} × {item.price} DA</p>
                </div>
              </div>
            ))}

            <div className="pt-4 border-t">
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-500">المجموع:</span>
                <span className="text-sm font-medium">{getTotalAmount()} DA</span>
              </div>
              <div className="flex flex-col gap-2">
                <Button asChild className="w-full">
                  <Link href="/cart">عرض السلة</Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/checkout">شراء الآن</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

