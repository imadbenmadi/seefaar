"use client"

import { useCartStore } from "@/store/cart-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ShoppingCart, Heart, Trash2, AlertCircle } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

export default function CartSummary() {
  const { 
    items, 
    wishlist,
    getCartSummary, 
    validateCart, 
    clearCart, 
    clearWishlist,
    getWishlistCount 
  } = useCartStore()
  
  const { toast } = useToast()
  const summary = getCartSummary()
  const validation = validateCart()
  const wishlistCount = getWishlistCount()

  const handleClearCart = () => {
    clearCart()
    toast({
      title: "تم مسح السلة",
      description: "تم مسح جميع المنتجات من سلة التسوق.",
    })
  }

  const handleClearWishlist = () => {
    clearWishlist()
    toast({
      title: "تم مسح المفضلة",
      description: "تم مسح جميع المنتجات من المفضلة.",
    })
  }

  if (items.length === 0 && wishlist.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            ملخص السلة والمفضلة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>السلة والمفضلة فارغتان</p>
            <p className="text-sm">ابدأ بإضافة منتجات إلى سلة التسوق أو المفضلة</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cart Summary */}
      {items.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                سلة التسوق
                <Badge variant="secondary">{summary.itemCount}</Badge>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleClearCart}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                مسح السلة
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Validation Errors */}
            {!validation.isValid && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-700 mb-2">
                  <AlertCircle className="w-4 h-4" />
                  <span className="font-medium">أخطاء في السلة:</span>
                </div>
                <ul className="text-sm text-red-600 space-y-1">
                  {validation.errors.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Cart Details */}
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>عدد المنتجات:</span>
                <span className="font-medium">{summary.itemCount}</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span>المجموع الفرعي:</span>
                <span className="font-medium">{summary.subtotal.toLocaleString()} DA</span>
              </div>
              
              {summary.totalDiscount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>التوفير:</span>
                  <span className="font-medium">-{summary.totalDiscount.toLocaleString()} DA</span>
                </div>
              )}
              
              <Separator />
              
              <div className="flex justify-between text-lg font-bold">
                <span>المجموع الكلي:</span>
                <span>{summary.totalAmount.toLocaleString()} DA</span>
              </div>
              
              {summary.storeCount > 1 && (
                <div className="text-sm text-gray-500 text-center">
                  المنتجات من {summary.storeCount} متجر مختلف
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Wishlist Summary */}
      {wishlist.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                المفضلة
                <Badge variant="secondary">{wishlistCount}</Badge>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleClearWishlist}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                مسح المفضلة
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>عدد المنتجات في المفضلة:</span>
                <span className="font-medium">{wishlistCount}</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span>إجمالي قيمة المفضلة:</span>
                <span className="font-medium">
                  {wishlist.reduce((total, item) => total + item.price, 0).toLocaleString()} DA
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="flex gap-3">
        {items.length > 0 && (
          <Button className="flex-1" size="lg">
            <ShoppingCart className="w-4 h-4 mr-2" />
            إتمام الطلب
          </Button>
        )}
        
        {wishlist.length > 0 && (
          <Button variant="outline" className="flex-1" size="lg">
            <Heart className="w-4 h-4 mr-2" />
            عرض المفضلة
          </Button>
        )}
      </div>
    </div>
  )
}
