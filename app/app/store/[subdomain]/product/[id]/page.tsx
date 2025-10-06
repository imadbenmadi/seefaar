"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ChevronRight,
  Minus,
  Plus,
  Heart,
  Share2,
  ShoppingCart,
  Star,
  Truck,
  Shield,
  RotateCcw,
  Check,
  Loader2,
  Bell,
} from "lucide-react"
import { useParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import ProductCard from "@/components/product-card"
import { useToast } from "@/components/ui/use-toast"
import { useCartStore } from "@/store/cart-store"
import { cn, getImageSrc } from "@/lib/utils"
import { useStoreTheme, useStore } from "@/components/providers/StoreContext"

import InlineCheckoutForm from "@/components/inline-checkout-form"
import Reviews from "@/components/reviews"

// Define interfaces for our data
interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  productImages: { id: string; url: string }[]
  categoryId: string
  category: { id: string; name: string }
  subcategoryId: string | null
  subcategory: { id: string; name: string } | null
  brand: string
  inStock: boolean
  isNew: boolean
  discount: number
  affiliateCommission: number
  rating: number
  reviews: number
  specifications?: { [key: string]: string }
}

interface Category {
  id: string
  name: string
  subcategories: { id: string; name: string }[]
}

interface StorageOption {
  size: string
  price: number
}

interface ColorOption {
  name: string
  value: string
}

export default function ProductPage() {
  const params = useParams()
  const { toast } = useToast()
  const { addItem } = useCartStore()
  const { primaryColor, secondaryColor, accentColor } = useStoreTheme()
  const { store } = useStore()
  const [product, setProduct] = useState<Product | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [mainImage, setMainImage] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [isScrolled, setIsScrolled] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])

  // Example storage and color options - in a real app, these might come from the API
  const storageOptions: StorageOption[] = [
    { size: "128GB", price: 20000 },
    { size: "256GB", price: 25000 },
    { size: "512GB", price: 30000 },
    { size: "1TB", price: 40000 },
  ]

  const colorOptions: ColorOption[] = [
    { name: "Black", value: "#000000" },
    { name: "White", value: "#FFFFFF" },
    { name: "Silver", value: "#C0C0C0" },
    { name: "Gold", value: "#FFD700" },
  ]

  const [selectedColor, setSelectedColor] = useState(colorOptions[0])
  const [selectedStorage, setSelectedStorage] = useState(storageOptions[1])

  // Add scroll event listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories')
        if (!response.ok) throw new Error('Failed to fetch categories')
        const data = await response.json()
        setCategories(data)
      } catch (error) {
        console.error('Error fetching categories:', error)
      }
    }

    fetchCategories()
  }, [])

  // Fetch product data when the component mounts or the ID changes
  useEffect(() => {
    const fetchProduct = async () => {
      if (!store) return
      
      setIsLoading(true)
      try {
        const response = await fetch(`/api/products/${params.id}?storeId=${store.id}`)
        if (!response.ok) {
          throw new Error("Failed to fetch product")
        }
        
        const data = await response.json()
        setProduct(data.product)
        setRelatedProducts(data.relatedProducts)
        
        // Set the main image to the product's main image or the first image from productImages
        if (data.product) {
          setMainImage(getImageSrc(data.product.image, data.product.name) || (data.product.productImages[0]?.url || "/placeholder.svg"))
        }
      } catch (error) {
        console.error("Error fetching product:", error)
        toast({
          title: "خطأ",
          description: "فشل في تحميل تفاصيل المنتج.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    if (store) {
      fetchProduct()
    }
  }, [params.id, store, toast])

  const handleAddToCart = () => {
    if (!product) return

    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity,
    })

    toast({
      title: "تمت الإضافة إلى السلة",
      description: `تمت إضافة ${product.name} إلى سلة التسوق.`,
      duration: 3000,
    })
  }

  const handleAddToWishlist = () => {
    if (!product) return

    toast({
      title: "تمت الإضافة إلى المفضلة",
      description: `تمت إضافة ${product.name} إلى قائمة المفضلة.`,
      duration: 3000,
    })
  }

  // Calculate the discounted price if there's a discount
  const calculateDiscountedPrice = (basePrice: number, discount: number) => {
    if (!discount) return null
    return basePrice - (basePrice * discount / 100)
  }

  // If loading, show a loading skeleton
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
            <div className="flex justify-center items-center min-h-[400px]">
              <div className="flex flex-col items-center">
                <Loader2 className="h-10 w-10 animate-spin text-green-500 mb-4" />
                <p className="text-gray-500">جاري تحميل تفاصيل المنتج...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // If product not found, show an error
  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
            <div className="flex justify-center items-center min-h-[400px]">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">المنتج غير موجود</h2>
                <p className="text-gray-500 mb-4">المنتج الذي تبحث عنه غير موجود أو تم إزالته.</p>
                <Button asChild>
                  <Link href="/">الرئيسية</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <main className="py-8">

        {/* Breadcrumbs */}
        <div className="container mx-auto px-4 mb-6">
          <div className="flex items-center text-sm text-gray-500">
            <Link href="/" className="hover:text-green-500 p-2">
              الرئيسية
            </Link>
            <ChevronRight className="h-4 w-4 mx-2" />
            <Link href={`/category/${product.category.id}`} className="hover:text-green-500">
              {product.category.name}
            </Link>
            {product.subcategory && (
              <>
                <ChevronRight className="h-4 w-4 mx-2" />
                <Link href={`/category/${product.category.id}?subcategory=${product.subcategory.id}`} className="hover:text-green-500">
                  {product.subcategory.name}
                </Link>
              </>
            )}
            <ChevronRight className="h-4 w-4 mx-2" />
            <span className="text-gray-900 font-medium">{product.name}</span>
          </div>
        </div>

        {/* Product Details */}
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
              {/* Product Images */}
              <div>
                <div className="mb-4 bg-gray-100 rounded-lg overflow-hidden">
                  <Image
                    src={getImageSrc(mainImage, product.name)}
                    alt={product.name}
                    width={600}
                    height={600}
                    className="w-full h-auto object-contain"
                  />
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    className="bg-gray-100 rounded-lg overflow-hidden border-2 hover:border-green-500 focus:border-green-500 transition-colors"
                    onClick={() => setMainImage(getImageSrc(product.image, product.name))}
                  >
                    <Image
                      src={getImageSrc(product.image, product.name)}
                      alt={product.name}
                      width={150}
                      height={150}
                      className="w-full h-auto object-contain"
                    />
                  </button>
                  {product.productImages.map((img, index) => (
                    <button
                      key={img.id}
                      className="bg-gray-100 rounded-lg overflow-hidden border-2 hover:border-green-500 focus:border-green-500 transition-colors"
                      onClick={() => setMainImage(getImageSrc(img.url, `${product.name} - Image ${index + 1}`))}
                    >
                      <Image
                        src={getImageSrc(img.url, `${product.name} - Image ${index + 1}`)}
                        alt={`${product.name} - Image ${index + 1}`}
                        width={150}
                        height={150}
                        className="w-full h-auto object-contain"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Info */}
              <div>
                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {product.isNew && <Badge className="bg-green-500 hover:bg-green-600">جديد</Badge>}
                  {product.discount > 0 && (
                    <Badge className="bg-red-500 hover:bg-red-600">-{product.discount}%</Badge>
                  )}
                </div>

                {/* Product name and rating */}
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h1>

                <div className="flex items-center mb-4">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-5 w-5 ${
                          i < Math.floor(product.rating)
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500 ml-2">({product.reviews} تقييم)</span>
                </div>

                {/* Price */}
                <div className="mb-6">
                  {product.discount > 0 ? (
                    <div className="flex items-center gap-2">
                      <span className="text-3xl font-bold text-gray-900">
                        {calculateDiscountedPrice(product.price, product.discount)?.toLocaleString()} DA
                      </span>
                      <span className="text-lg text-gray-500 line-through">
                        {product.price.toLocaleString()} DA
                      </span>
                    </div>
                  ) : (
                    <span className="text-3xl font-bold text-gray-900">{product.price.toLocaleString()} DA</span>
                  )}
                </div>

                {/* Short description */}
                <p className="text-gray-600 mb-6">{product.description}</p>

                {/* Storage selection */}
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 mb-2">التخزين</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {storageOptions.map((option) => (
                      <button
                        key={option.size}
                        className={`py-2 px-4 border rounded-md text-sm font-medium transition-colors ${
                          selectedStorage.size === option.size
                            ? `bg-opacity-10 text-opacity-100`
                            : "border-gray-300 hover:border-opacity-50"
                        }`}
                        style={{
                          borderColor: selectedStorage.size === option.size ? primaryColor : undefined,
                          backgroundColor: selectedStorage.size === option.size ? primaryColor + '20' : undefined,
                          color: selectedStorage.size === option.size ? primaryColor : undefined,
                        }}
                        onClick={() => setSelectedStorage(option)}
                      >
                        {option.size}
                        <span className="block text-xs text-gray-500">
                          {(product.price + option.price).toLocaleString()} DA
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color selection */}
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 mb-2">اللون: {selectedColor.name}</h3>
                  <div className="flex space-x-3">
                    {colorOptions.map((color) => (
                      <button
                        key={color.name}
                        className={`w-8 h-8 rounded-full transition-transform ${
                          selectedColor.name === color.name
                            ? "ring-2 ring-offset-2 scale-110"
                            : ""
                        }`}
                        style={{ 
                          backgroundColor: color.value,
                          '--tw-ring-color': selectedColor.name === color.name ? primaryColor : undefined
                        } as React.CSSProperties}
                        onClick={() => setSelectedColor(color)}
                      >
                        <span className="sr-only">{color.name}</span>
                      </button>
                    ))}
                  </div>
                </div>


                {/* SKU, category, etc. */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-gray-500">الماركة:</div>
                    <div>{product.brand}</div>
                    <div className="text-gray-500">الفئة:</div>
                    <div>{product.category.name}</div>
                    {product.subcategory && (
                      <>
                        <div className="text-gray-500">الفئة الفرعية:</div>
                        <div>{product.subcategory.name}</div>
                      </>
                    )}
                    <div className="text-gray-500">التوفر:</div>
                    <div className={product.inStock ? "text-green-600" : "text-red-600"}>
                      {product.inStock ? "متوفر" : "غير متوفر"}
                    </div>

                  </div>
                </div>
              </div>
            </div>

            {/* Product information tabs */}
            <div className="border-t border-gray-200 p-6">
              <Tabs defaultValue="description" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-6">
                  <TabsTrigger value="reviews">التقييمات</TabsTrigger>
                </TabsList>

                <TabsContent value="reviews" className="pt-2">
                  <Reviews productId={product.id} />
                </TabsContent>
              </Tabs>
            </div>



          </div>
        </div>
        
        {/* Inline Checkout Form - Moved to Top */}
        <InlineCheckoutForm
          product={{
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
          }}
          quantity={quantity}
          selectedOptions={{
            storage: selectedStorage.size,
            color: selectedColor.name
          }}
        />


        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="container mx-auto px-4 mt-12">
            <h2 className="text-2xl font-bold mb-6">منتجات ذات صلة</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={{
                    id: relatedProduct.id,
                    name: relatedProduct.name,
                    brand: relatedProduct.brand,
                    price: relatedProduct.price,
                    image: relatedProduct.image,
                    rating: relatedProduct.rating,
                    reviews: relatedProduct.reviews,
                    inStock: relatedProduct.inStock,
                    isNew: relatedProduct.isNew,
                    discount: relatedProduct.discount,
                    category: relatedProduct.category.name,
                    affiliateCommission: relatedProduct.affiliateCommission || 0,
                    subdomain: params.subdomain as string,
                  }}
                  onAddToCart={() => {
                    toast({
                      title: "تمت الإضافة إلى السلة",
                      description: `تمت إضافة ${relatedProduct.name} إلى سلة التسوق.`,
                      duration: 3000,
                    })
                  }}
                  onAddToWishlist={() => {
                    toast({
                      title: "تمت الإضافة إلى المفضلة",
                      description: `تمت إضافة ${relatedProduct.name} إلى قائمة المفضلة.`,
                      duration: 3000,
                    })
                  }}
                  subdomain={params.subdomain as string}
                />    
              ))}
            </div>
          </div>
        )}

      </main>

      {/* Footer would be here but is omitted for brevity */}
    </div>
  )
}

