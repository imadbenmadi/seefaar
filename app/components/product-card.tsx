"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, ShoppingCart, Eye, Star } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn, getImageSrc } from "@/lib/utils"
import { useAuth } from "@/components/auth/AuthContext"
import { useStoreTheme } from "@/components/providers/StoreContext"

interface ProductCardProps {
  product: {
    id: string
    name: string
    brand: string
    price: number
    image: string
    rating: number
    reviews: number
    inStock: boolean
    isNew: boolean
    discount: number
    category: string
    affiliateCommission: number
    subdomain: string
  }
  onAddToCart: () => void
  onAddToWishlist: () => void
  subdomain: string
}

export default function ProductCard({ product, onAddToCart, onAddToWishlist, subdomain }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const { user } = useAuth()
  const { primaryColor, secondaryColor, accentColor } = useStoreTheme()

  const discountedPrice = product.discount > 0 ? product.price - product.price * (product.discount / 100) : null
  const commissionValue = product.price * (product.affiliateCommission / 100)


  return (
    <div
      className="group bg-white rounded-lg overflow-hidden border border-gray-200 transition-all duration-300 hover:shadow-md relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        {product.isNew && <Badge className="bg-green-500 hover:bg-green-600">جديد</Badge>}
        {product.discount > 0 && <Badge className="bg-red-500 hover:bg-red-600">-{product.discount}%</Badge>}
        <Badge style={{ backgroundColor: accentColor }} className="text-white hover:opacity-90">
           {commissionValue} DA عمولة
          </Badge>
      </div>

      {/* Quick actions */}
      <div
        className={cn(
          "absolute top-3 right-3 z-10 flex flex-col gap-2 transition-all duration-300",
          isHovered ? "opacity-100" : "opacity-0",
        )}
      >
        <Button
          variant="secondary"
          size="icon"
          className="h-8 w-8 rounded-full bg-white hover:bg-gray-100 text-gray-700"
          onClick={(e) => {
            e.preventDefault()
            onAddToWishlist()
          }}
        >
           
          <span className="sr-only">إضافة إلى المفضلة</span>
        </Button>
        <Button
          variant="secondary"
          size="icon"
          className="h-8 w-8 rounded-full bg-white hover:bg-gray-100 text-gray-700"
          onClick={(e) => {
            e.preventDefault()
          }}
        >
          <Eye className="h-4 w-4" />
          <span className="sr-only">عرض سريع</span>
        </Button>
      </div>

      {/* Product image */}
      <Link href={`/store/${subdomain}/product/${product.id}`} className="block relative pt-4 px-4 pb-2">
        <div className="aspect-square relative overflow-hidden rounded-md bg-gray-100">
          <Image
            src={getImageSrc(product.image, product.name)}
            alt={product.name}
            fill
            className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      </Link>

      {/* Product info */}
      <div className="p-4">
        <div className="text-xs text-gray-500 mb-1">{product.brand}</div>
        <Link href={`/store/${subdomain}/product/${product.id}`} className="block">
          <h3 className="font-medium text-gray-900 mb-1 line-clamp-2 hover:text-orange-500 transition-colors text-sm sm:text-base">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center mb-2">
          <div className="flex items-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "h-3 w-3",
                  i < Math.floor(product.rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300",
                )}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500 ml-1">({product.reviews})</span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            {discountedPrice ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                <span className="font-bold text-gray-900 text-sm sm:text-base">{discountedPrice.toLocaleString()} DA</span>
                <span className="text-xs sm:text-sm text-gray-500 line-through">{product.price.toLocaleString()} DA</span>
                  <span className="text-xs" style={{ color: accentColor }}>
                    ({commissionValue} DA عمولة)
                  </span>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                <span className="font-bold text-gray-900 text-sm sm:text-base">{product.price.toLocaleString()} DA</span>
                  <span className="text-xs" style={{ color: accentColor }}>
                    ({commissionValue} DA عمولة)
                  </span>
              </div>
            )}
          </div>

          <div className="flex items-center">
            {product.inStock ? (
              <span className="text-xs text-green-600 mr-2">متوفر</span>
            ) : (
              <span className="text-xs text-red-600 mr-2">غير متوفر</span>
            )}
          </div>
        </div>

        <div className="flex gap-2 mt-3">
          <Button
            className="flex-1 text-white flex items-center justify-center text-xs sm:text-sm hover:opacity-90"
            style={{ backgroundColor: primaryColor }}
            disabled={!product.inStock}
            onClick={(e) => {
              e.preventDefault()
              onAddToCart()
            }}
          >
            <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">إضافة للسلة</span>
            <span className="sm:hidden">إضافة</span>
          </Button>
          
          <Button
            className="flex-1 text-white text-xs sm:text-sm hover:opacity-90"
            style={{ backgroundColor: secondaryColor }}
            disabled={!product.inStock}
            onClick={(e) => {
              e.preventDefault()
              window.location.href = `/store/${subdomain}/product/${product.id}`
            }}
          >
            <span className="hidden sm:inline">شراء الآن</span>
            <span className="sm:hidden">شراء</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

