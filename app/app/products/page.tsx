"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import ProductCard from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { useCartStore } from "@/store/cart-store"

interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  brand: string
  category: {
    id: string
    name: string
  }
  inStock: boolean
  isNew: boolean
  discount: number
  rating: number
  reviews: number
  affiliateCommission: number
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [sortBy, setSortBy] = useState("newest")
  const [priceRange, setPriceRange] = useState("all")
  const { toast } = useToast()
  const { addItem } = useCartStore()
  const searchParams = useSearchParams()
  const categoryId = searchParams.get('category')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const url = categoryId 
          ? `/api/products?category=${categoryId}`
          : '/api/products'
        
        const response = await fetch(url)
        if (!response.ok) throw new Error('Failed to fetch products')
        const data = await response.json()
        setProducts(data.products || [])
      } catch (error) {
        console.error('Error fetching products:', error)
        toast({
          title: "Error",
          description: "Failed to load products. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchProducts()
  }, [categoryId, toast])

  const handleAddToCart = (product: Product) => {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
      affiliateCommission: product.affiliateCommission || 0,
      productCommission: 0
    })

    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    })
  }

  const filteredAndSortedProducts = [...products]
    .filter(product => {
      if (priceRange === "all") return true
      const [min, max] = priceRange.split("-").map(Number)
      return product.price >= min && (!max || product.price <= max)
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.price - b.price
        case "price-desc":
          return b.price - a.price
        case "name":
          return a.name.localeCompare(b.name)
        default: // newest
          return new Date(b.id).getTime() - new Date(a.id).getTime()
      }
    })

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-8">
        <h1 className="text-3xl font-bold">جميع المنتجات</h1>
        
        <div className="flex flex-wrap gap-4">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="ترتيب حسب" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">الأحدث</SelectItem>
              <SelectItem value="price-asc">السعر: من الأقل إلى الأعلى</SelectItem>
              <SelectItem value="price-desc">السعر: من الأعلى إلى الأقل</SelectItem>
              <SelectItem value="name">الاسم</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priceRange} onValueChange={setPriceRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="نطاق السعر" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الأسعار</SelectItem>
              <SelectItem value="0-5000">0 - 5000 DA</SelectItem>
              <SelectItem value="5000-10000">5000 - 10000 DA</SelectItem>
              <SelectItem value="10000-20000">10000 - 20000 DA</SelectItem>
              <SelectItem value="20000">20000+ DA</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 rounded-lg aspect-square mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredAndSortedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={{
                id: product.id,
                name: product.name,
                brand: product.brand,
                price: product.price,
                image: product.image,
                rating: product.rating,
                reviews: product.reviews,
                inStock: product.inStock,
                isNew: product.isNew,
                discount: product.discount,
                category: product.category.name,
                affiliateCommission: product.affiliateCommission
              }}
              onAddToCart={() => handleAddToCart(product)}
              onAddToWishlist={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  )
} 