"use client"

import React, { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronRight, Filter, Grid3X3, List, ChevronDown, X, Star, Loader2, Heart } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet"
import ProductCard from "@/components/product-card"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { useStoreTheme, useStore } from "@/components/providers/StoreContext"

// Define interfaces for our data
interface Category {
  id: string
  name: string
  description: string
  image: string
  subcategories: Subcategory[]
  priceRange?: {
    min: number
    max: number
  }
  _count?: {
    products: number
  }
}

interface Subcategory {
  id: string
  name: string
}

interface Product {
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
  affiliateCommission: number
  category: {
    id: string
    name: string
  }
  subcategory?: {
    id: string
    name: string
  } | null
}

export default function CategoryPage({ params }: { params: { slug: string, subdomain: string } }) {
  // Get the category ID from the URL
  const categoryId = params.slug;
  const { primaryColor, secondaryColor, accentColor } = useStoreTheme()
  const { store } = useStore()
  
  const [category, setCategory] = useState<Category | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [view, setView] = useState<"grid" | "list">("grid")
  const [sortBy, setSortBy] = useState("featured")
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000])
  const [selectedBrands, setSelectedBrands] = useState<string[]>([])
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [showInStock, setShowInStock] = useState(false)
  const [showDiscount, setShowDiscount] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  // Fetch category and products based on category ID
  useEffect(() => {
    const fetchCategoryData = async () => {
      if (!store) return
      
      setIsLoading(true)
      try {
        // Fetch category data
        const categoryResponse = await fetch(`/api/categories/${categoryId}?storeId=${store.id}`)
        if (!categoryResponse.ok) throw new Error("Failed to fetch category")
        const categoryData = await categoryResponse.json()
        setCategory(categoryData)
        
        // Set price range based on category data or default
        if (categoryData?.priceRange) {
          setPriceRange([categoryData.priceRange.min, categoryData.priceRange.max])
        }
        
        // Fetch products for this category
        const productsResponse = await fetch(`/api/products?categoryId=${categoryId}&storeId=${store.id}`)
        if (!productsResponse.ok) throw new Error("Failed to fetch products")
        const productsData = await productsResponse.json()
        setProducts(productsData.products || [])
        setFilteredProducts(productsData.products || [])
      } catch (error) {
        console.error("Error fetching category data:", error)
        toast({
          title: "Error",
          description: "Failed to load category data. Please try again.",
          variant: "destructive"
        })
      } finally {
        setIsLoading(false)
      }
    }

    if (categoryId && store) {
      fetchCategoryData()
    }

    // Reset filters when category changes
    setSelectedBrands([])
    setSelectedSubcategories([])
    setShowInStock(false)
    setShowDiscount(false)
  }, [categoryId, store, toast])

  // Apply filters function
  const applyFilters = () => {
    let filtered = [...products]
    
    // Filter by price range
    filtered = filtered.filter(
      (product) => product.price >= priceRange[0] && product.price <= priceRange[1]
    )

    // Filter by selected brands
    if (selectedBrands.length > 0) {
      filtered = filtered.filter((product) => selectedBrands.includes(product.brand))
    }

    // Filter by selected subcategories
    if (selectedSubcategories.length > 0) {
      filtered = filtered.filter(
        (product) => product.subcategory && selectedSubcategories.includes(product.subcategory.name)
      )
    }

    // Filter by in-stock status
    if (showInStock) {
      filtered = filtered.filter((product) => product.inStock)
    }

    // Filter by discount
    if (showDiscount) {
      filtered = filtered.filter((product) => product.discount > 0)
    }

    // Apply sorting
    if (sortBy === 'price-low-high') {
      filtered.sort((a, b) => a.price - b.price)
    } else if (sortBy === 'price-high-low') {
      filtered.sort((a, b) => b.price - a.price)
    } else if (sortBy === 'newest') {
      filtered = filtered.filter(product => product.isNew).concat(filtered.filter(product => !product.isNew))
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating)
    }
    
    setFilteredProducts(filtered)
  }

  // Apply filters whenever filter criteria change
  useEffect(() => {
    applyFilters()
  }, [sortBy, priceRange, selectedBrands, selectedSubcategories, showInStock, showDiscount, products])

  // Handler for clearing all filters
  const clearAllFilters = () => {
    setPriceRange(category?.priceRange ? [category.priceRange.min, category.priceRange.max] : [0, 500000])
    setSelectedBrands([])
    setSelectedSubcategories([])
    setShowInStock(false)
    setShowDiscount(false)
  }

  // Loading state
  if (isLoading) {
  return (
      <div className="container mx-auto py-8 px-4">
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="flex flex-col items-center">
            <Loader2 className="h-10 w-10 animate-spin text-green-500 mb-4" />
            <p className="text-gray-500">Loading category...</p>
          </div>
        </div>
      </div>
    )
  }

  // If category not found
  if (!category) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Category Not Found</h2>
              <p className="text-gray-500 mb-4">The category you're looking for doesn't exist or has been removed.</p>
              <Button asChild>
                <Link href="/">Return to Home</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Get unique brands and subcategories for filters
  const uniqueBrands = Array.from(new Set(products.map(product => product.brand)))
  const productSubcategories = products
    .filter(product => product.subcategory)
    .map(product => product.subcategory?.name)
  const uniqueSubcategories = Array.from(new Set(productSubcategories.filter(Boolean) as string[]))

  return (
    <div className="bg-gray-50 min-h-screen">
        {/* Breadcrumbs */}
      <div className="container mx-auto py-4 px-4">
          <div className="flex items-center text-sm text-gray-500">
          <Link href="/" className="hover:text-green-500">
            Home
          </Link>
            <ChevronRight className="h-4 w-4 mx-2" />
          <span className="text-gray-900 font-medium">{category.name}</span>
        </div>
      </div>

      {/* Category Banner */}
      <div className="bg-white border-y">
        <div className="container mx-auto py-6 px-4">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0">
              <h1 className="text-3xl font-bold mb-2">{category.name}</h1>
              <p className="text-gray-600 max-w-2xl">{category.description}</p>
            </div>
            <div className="w-full md:w-auto">
              <p className="text-sm text-gray-500 mb-1 text-center md:text-right">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found
              </p>
            </div>
          </div>
          </div>
        </div>

      {/* Content */}
      <div className="container mx-auto py-8 px-4">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar - Desktop */}
          <div className="w-full lg:w-1/4 xl:w-1/5 hidden lg:block">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                  <h2 className="font-bold text-lg">Filters</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-500 hover:text-green-500"
                    onClick={clearAllFilters}
                  >
                  Clear All
                  </Button>
                </div>

              {/* Rest of the sidebar filter components */}
              {/* ... */}
            </div>
            </div>

          {/* Main Content */}
            <div className="flex-1">
              {/* Toolbar */}
              <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center">
                    <Sheet>
                      <SheetTrigger asChild className="lg:hidden">
                        <Button variant="outline" size="sm" className="mr-2">
                          <Filter className="h-4 w-4 mr-2" />
                          Filters
                        </Button>
                      </SheetTrigger>
                      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                      {/* Mobile Filters */}
                      {/* ... */}
                      </SheetContent>
                    </Sheet>

                  <div className="flex items-center space-x-2">
                    <Button
                      variant={view === "grid" ? "default" : "outline"}
                      size="icon"
                      className="w-8 h-8"
                      onClick={() => setView("grid")}
                    >
                      <Grid3X3 className="h-4 w-4" />
                      <span className="sr-only">Grid View</span>
                    </Button>
                    <Button
                      variant={view === "list" ? "default" : "outline"}
                      size="icon"
                      className="w-8 h-8"
                      onClick={() => setView("list")}
                    >
                      <List className="h-4 w-4" />
                      <span className="sr-only">List View</span>
                    </Button>
                  </div>
                  </div>

                <div className="w-full sm:w-auto">
                      <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-full sm:w-[200px]">
                          <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="featured">Featured</SelectItem>
                      <SelectItem value="price-low-high">Price: Low to High</SelectItem>
                      <SelectItem value="price-high-low">Price: High to Low</SelectItem>
                      <SelectItem value="newest">Newest First</SelectItem>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                        </SelectContent>
                      </Select>
                </div>
              </div>
              </div>

            {/* Products */}
              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                <h3 className="text-xl font-medium mb-2">No products found</h3>
                <p className="text-gray-500 mb-6">
                  Try adjusting your filters or browse our other categories.
                </p>
                <Button asChild>
                  <Link href="/">Continue Shopping</Link>
                </Button>
                </div>
              ) : view === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredProducts.map((product) => (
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
                      category: product.category?.name || category.name,
                      affiliateCommission: product.affiliateCommission,
                      subdomain: params.subdomain as string
                    }}
                    onAddToCart={() => {
                      toast({
                        title: "Added to cart",
                        description: `${product.name} has been added to your cart.`,
                      })
                    }}
                    onAddToWishlist={() => {
                      toast({
                        title: "Added to wishlist",
                        description: `${product.name} has been added to your wishlist.`,
                      })
                    }}
                    subdomain={params.subdomain as string}
                    />
                  ))}
                </div>
              ) : (
              // List view
              <div className="space-y-6">
                  {filteredProducts.map((product) => (
                    <div
                      key={product.id}
                    className="bg-white rounded-lg border border-gray-200 overflow-hidden flex flex-col sm:flex-row"
                    >
                    <div className="sm:w-[200px] p-4">
                          <Link href={`/product/${product.id}`} className="block">
                            <Image
                              src={product.image || "/placeholder.svg"}
                              alt={product.name}
                          width={200}
                          height={200}
                          className="object-contain h-[200px] w-full"
                            />
                          </Link>
                        </div>
                    <div className="flex-1 p-4 flex flex-col">
                      <div className="mb-auto">
                            <div className="flex items-center mb-2">
                          <span className="text-sm text-gray-500">{product.brand}</span>
                          {product.isNew && <Badge className="ml-2 bg-green-500">New</Badge>}
                              {product.discount > 0 && (
                            <Badge className="ml-2 bg-red-500">-{product.discount}%</Badge>
                              )}
                            </div>
                        <Link href={`/product/${product.id}`}>
                          <h3 className="font-medium text-lg hover:text-green-500 transition-colors mb-2">
                                {product.name}
                              </h3>
                            </Link>
                            <div className="flex items-center mb-4">
                          <div className="flex mr-2">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star
                                    key={i}
                                className={`h-4 w-4 ${
                                  i < Math.floor(product.rating)
                                    ? "text-yellow-400 fill-yellow-400"
                                    : "text-gray-300"
                                }`}
                                  />
                                ))}
                              </div>
                          <span className="text-sm text-gray-500">({product.reviews})</span>
                        </div>
                      </div>
                      <div className="flex items-end justify-between mt-4">
                        <div>
                          {product.discount > 0 ? (
                            <div>
                              <span className="text-lg font-bold">
                                {product.price - (product.price * product.discount) / 100} DA
                              </span>
                              <span className="text-sm text-gray-500 line-through ml-2">{product.price} DA</span>
                            </div>
                          ) : (
                            <span className="text-lg font-bold">{product.price} DA</span>
                          )}
                          <div className="text-sm text-gray-500 mt-1">
                            {product.inStock ? "متوفر" : "غير متوفر"}
                          </div>
                            </div>
                            <div className="flex space-x-2">
                              <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              toast({
                                title: "Added to wishlist",
                                description: `${product.name} has been added to your wishlist.`,
                              })
                            }}
                          >
                             
                              </Button>
                              <Button
                            size="sm"
                            className="text-white hover:opacity-90"
                            style={{ backgroundColor: primaryColor }}
                            disabled={!product.inStock}
                            onClick={() => {
                              toast({
                                title: "Added to cart",
                                description: `${product.name} has been added to your cart.`,
                              })
                            }}
                          >
                            Add to Cart
                              </Button>
                        </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            {/* Pagination if needed */}
            {filteredProducts.length > 0 && (
              <div className="mt-8 flex justify-center">
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" disabled>
                    Previous
                  </Button>
                  <Button variant="default" size="sm">
                    1
                  </Button>
                  <Button variant="outline" size="sm">
                    2
                  </Button>
                  <Button variant="outline" size="sm">
                    3
                  </Button>
                  <Button variant="outline" size="sm">
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

