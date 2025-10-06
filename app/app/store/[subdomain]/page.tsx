"use client"

import { useState, useEffect } from "react"
import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Star,
  ShoppingCart,
  Heart,
  Store,
  Package,
  ShoppingBag
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import ProductCard from "@/components/product-card"
import CategoryCard from "@/components/category-card"
import StoreHeader from "@/components/layout/store-header"
import { useToast } from "@/hooks/use-toast"
import { StoreProvider, useStore, useStoreTheme } from "@/components/providers/StoreContext"
import { cn, getStoreDisplayUrl } from "@/lib/utils"
import ComponentLoader from "@/components/ai/ComponentLoader"

interface StorePageProps {
  params: {
    subdomain: string
  }
}

interface Category {
  id: string
  name: string
  description?: string | null
  image?: string | null
  count: number
}

interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  brand: string
  inStock: boolean
  isNew: boolean
  isFeatured: boolean
  discount: number
  rating: number
  reviews: number
  affiliateCommission: number
}

function StoreHomepage({ subdomain }: { subdomain: string }) {
  const { store, isLoading, getStoreUrl } = useStore()
  const { primaryColor, secondaryColor, accentColor } = useStoreTheme()
  const { toast } = useToast()
  
  const [categories, setCategories] = useState<Category[]>([])
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [newArrivals, setNewArrivals] = useState<Product[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [isDataLoading, setIsDataLoading] = useState(true)

  useEffect(() => {
    if (store) {
      fetchStoreData()
    }
  }, [store])

  const fetchStoreData = async () => {
    if (!store) return
    
    setIsDataLoading(true)
    try {
      // Fetch store-specific data
      const [categoriesRes, productsRes] = await Promise.all([
        fetch(`/api/categories?storeId=${store.id}`),
        fetch(`/api/products?storeId=${store.id}`)
      ])

      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json()
        setCategories(categoriesData)
      }

      if (productsRes.ok) {
        const productsData = await productsRes.json()
        const products = productsData.products || []
        setProducts(products)
        setFeaturedProducts(products.filter((p: Product) => p.isFeatured).slice(0, 8))
        setNewArrivals(products.filter((p: Product) => p.isNew).slice(0, 8))
      }
    } catch (error) {
      console.error('Error fetching store data:', error)
      toast({
        title: "Error",
        description: "Failed to load store data.",
        variant: "destructive",
      })
    } finally {
      setIsDataLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل المتجر...</p>
        </div>
      </div>
    )
  }

  if (!isLoading && !store) {
    notFound()
  }

  // Type guard to ensure store is not null
  if (!store) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Store Header */}
      <StoreHeader 
        categories={categories.map(cat => ({ 
          id: cat.id, 
          name: cat.name, 
          subcategories: [] 
        }))}
        isScrolled={false}
        store={{
          id: store.id,
          name: store.name,
          subdomain: store.subdomain,
          primaryColor: primaryColor,
          secondaryColor: secondaryColor,
          accentColor: accentColor,
          logo: store.logo
        }}
      />

      {/* Hero Section (AI override) */}
      <ComponentLoader
        componentName="hero"
        fallbackComponent={
          <section className="py-12" style={{ backgroundColor: primaryColor + '10' }}>
            <div className="container mx-auto px-4 text-center">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                مرحباً بك في {store.name}
              </h2>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                {store.description || "اكتشف منتجات رائعة بأسعار لا تُقاوم"}
              </p>
              <Button 
                size="lg"
                style={{ backgroundColor: primaryColor }}
                className="text-white hover:opacity-90"
              >
                تسوق الآن <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </section>
        }
      />

      {/* Categories (AI override) */}
      {categories.length > 0 && (
        <ComponentLoader
          componentName="categories"
          fallbackComponent={
            <section className="py-12 bg-white">
              <div className="container mx-auto px-4">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">تسوق حسب الفئة</h2>
                  <Link
                    href={`/store/${subdomain}/categories`}
                    className="text-sm font-medium hover:underline"
                    style={{ color: primaryColor }}
                  >
                    عرض الكل <ArrowRight className="ml-1 h-4 w-4 inline" />
                  </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {categories.slice(0, 6).map((category) => (
                    <CategoryCard
                      key={category.id}
                      category={{
                        id: category.id,
                        name: category.name,
                        image: category.image || '/placeholder.jpg',
                        count: category.count
                      }}
                    />
                  ))}
                </div>
              </div>
            </section>
          }
        />
      )}

      {/* All Products (AI override for product card) */}
      {products.length > 0 && (
        <ComponentLoader
          componentName="productCard"
          fallbackComponent={
            <section className="py-12 bg-gray-50">
              <div className="container mx-auto px-4">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">جميع المنتجات</h2>
                  <Link
                    href={`/store/${subdomain}/products`}
                    className="text-sm font-medium hover:underline"
                    style={{ color: primaryColor }}
                  >
                    عرض الكل <ArrowRight className="ml-1 h-4 w-4 inline" />
                  </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {products.map((product) => (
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
                        category: "Products",
                        affiliateCommission: product.affiliateCommission,
                        subdomain: subdomain
                      }}
                      onAddToCart={() => {
                        toast({
                          title: "تمت الإضافة إلى السلة",
                          description: `تمت إضافة ${product.name} إلى سلة التسوق.`,
                        })
                      }}
                      onAddToWishlist={() => {
                        toast({
                          title: "تمت الإضافة إلى المفضلة",
                          description: `تمت إضافة ${product.name} إلى قائمة المفضلة.`,
                        })
                      }}
                      subdomain={subdomain}
                    />
                  ))}
                </div>
              </div>
            </section>
          }
        />
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-12 bg-white">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">المنتجات المميزة</h2>
              <Link
                href={`/store/${subdomain}/products`}
                className="text-sm font-medium hover:underline"
                style={{ color: primaryColor }}
              >
                عرض الكل <ArrowRight className="ml-1 h-4 w-4 inline" />
              </Link>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 8).map((product) => (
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
                    category: "Featured",
                    affiliateCommission: product.affiliateCommission,
                    subdomain: subdomain
                  }}
                  onAddToCart={() => {
                    toast({
                      title: "تمت الإضافة إلى السلة",
                      description: `تمت إضافة ${product.name} إلى سلة التسوق.`,
                    })
                  }}
                  onAddToWishlist={() => {
                    toast({
                      title: "تمت الإضافة إلى المفضلة",
                      description: `تمت إضافة ${product.name} إلى قائمة المفضلة.`,
                    })
                  }}
                  subdomain={subdomain}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="py-12 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">الوافدات الجديدة</h2>
              <Link
                href={`/store/${subdomain}/products?sort=newest`}
                className="text-sm font-medium hover:underline"
                style={{ color: primaryColor }}
              >
                عرض الكل <ArrowRight className="ml-1 h-4 w-4 inline" />
              </Link>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {newArrivals.map((product) => (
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
                    category: "New",
                    affiliateCommission: product.affiliateCommission,
                    subdomain: subdomain
                  }}
                  onAddToCart={() => {
                    toast({
                      title: "تمت الإضافة إلى السلة",
                      description: `تمت إضافة ${product.name} إلى سلة التسوق.`,
                    })
                  }}
                  onAddToWishlist={() => {
                    toast({
                      title: "تمت الإضافة إلى المفضلة",
                      description: `تمت إضافة ${product.name} إلى قائمة المفضلة.`,
                    })
                  }}
                  subdomain={subdomain}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Affiliate Banner (if enabled) */}
      {store.isAffiliateEnabled && (
        <section className="py-12 bg-white">
          <div className="container mx-auto px-4">
            <Card className="text-center border-2" style={{ borderColor: accentColor }}>
              <CardHeader>
                <CardTitle className="text-2xl">انضم إلى برنامج الشراكة</CardTitle>
                <CardDescription>
                  اكسب {store.defaultCommissionRate}% عمولة على كل عملية بيع تحيلها
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-6">
                  شارك منتجاتنا مع جمهورك واكسب المال من كل إحالة ناجحة.
                </p>
                <Button 
                  style={{ backgroundColor: accentColor }}
                  className="text-white hover:opacity-90"
                >
                  كن شريكاً
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* Footer (AI override) */}
      <ComponentLoader
        componentName="footer"
        fallbackComponent={
          <footer className="bg-gray-900 text-white py-12">
            <div className="container mx-auto px-4">
              <div className="grid md:grid-cols-4 gap-8">
                <div>
                  <div className="flex items-center space-x-2 mb-4">
                    {store.logo ? (
                      <Image
                        src={store.logo}
                        alt={store.name}
                        width={32}
                        height={32}
                        className="rounded"
                      />
                    ) : (
                      <div 
                        className="w-8 h-8 rounded flex items-center justify-center"
                        style={{ backgroundColor: primaryColor }}
                      >
                        <Store className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <span className="text-lg font-bold">{store.name}</span>
                  </div>
                  <p className="text-gray-400">
                    {store.description || "متجرك الإلكتروني الموثوق"}
                  </p>
                </div>
                <div className="container mx-auto px-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-1">
                      <h3 className="text-lg font-semibold text-white mb-4">روابط سريعة</h3>
                      <ul className="space-y-2">
                        <li><Link href={getStoreUrl("/products")} className="text-gray-400 hover:text-white transition-colors">المنتجات</Link></li>
                        <li><Link href={getStoreUrl("/categories")} className="text-gray-400 hover:text-white transition-colors">الفئات</Link></li>
                        <li><Link href={getStoreUrl("/#about")} className="text-gray-400 hover:text-white transition-colors">من نحن</Link></li>
                        <li><Link href={getStoreUrl("/#contact")} className="text-gray-400 hover:text-white transition-colors">تواصل معنا</Link></li>
                      </ul>
                    </div>
                    <div className="md:col-span-1">
                      <h3 className="text-lg font-semibold text-white mb-4">خدمة العملاء</h3>
                      <ul className="space-y-2">
                        <li><Link href={getStoreUrl("/track-order")} className="text-gray-400 hover:text-white transition-colors">تتبع الطلب</Link></li>
                        <li><Link href={getStoreUrl("/#faq")} className="text-gray-400 hover:text-white transition-colors">الأسئلة الشائعة</Link></li>
                        <li><Link href={getStoreUrl("/#shipping")} className="text-gray-400 hover:text-white transition-colors">الشحن والإرجاع</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-4">معلومات التواصل</h4>
                      <div className="text-gray-400 space-y-2">
                        <p>البريد الإلكتروني: {store.adminEmail}</p>
                        <p>رابط المتجر: {getStoreDisplayUrl(store.subdomain)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
                <p>&copy; 2024 {store.name}. جميع الحقوق محفوظة. مدعوم من seefaar.</p>
              </div>
            </div>
          </footer>
        }
      />
    </div>
  )
}

export default function StorePage({ params }: StorePageProps) {
  return <StoreHomepage subdomain={params.subdomain} />
} 