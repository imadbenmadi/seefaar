"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import {
  Package,
  Search,
  Plus,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Eye,
  Pencil,
  Upload,
  X,
  ImageIcon,
  Download,
} from "lucide-react"

import { useAuth } from "@/components/auth/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { getImageSrc } from "@/lib/utils"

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

  rating: number
  reviews: number
  store: { id: string; name: string }
}

interface Category {
  id: string
  name: string
}

interface Subcategory {
  id: string
  name: string
}

interface Store {
  id: string
  name: string
}

export default function ProductsPage() {
  const { currentStore, isStoreAdmin } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    additionalImages: [] as string[],
    categoryId: "",
    subcategoryId: "",
    brand: "",
    inStock: true,
    isNew: false,
    discount: "0",
  })
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [sortField, setSortField] = useState("id")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [stores, setStores] = useState<Store[]>([])
  const [selectedStoreId, setSelectedStoreId] = useState<string>("")
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null)
  const [additionalImagePreviews, setAdditionalImagePreviews] = useState<string[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const mainImageInputRef = useRef<HTMLInputElement>(null)
  const additionalImageInputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    fetchProducts()
    fetchCategories()
    if (!isStoreAdmin) {
      fetchStores()
    }
  }, [isStoreAdmin])

  useEffect(() => {
    // Set preview URLs when editing a product with images
    if (editingProduct) {
      setMainImagePreview(editingProduct.image || null)
      const additionalImages = editingProduct.productImages.map(img => img.url)
      setAdditionalImagePreviews(additionalImages)
    } else {
      setMainImagePreview(null)
      setAdditionalImagePreviews([])
    }
  }, [editingProduct])

  const fetchProducts = async () => {
    try {
      const url = isStoreAdmin && currentStore 
        ? `/api/admin/products?storeId=${currentStore.id}`
        : "/api/admin/products"
      const response = await fetch(url)
      const data = await response.json()
      setProducts(data)
    } catch (error) {
      console.error("Error fetching products:", error)
      toast.error("فشل في جلب المنتجات")
    }
  }

  const fetchCategories = async () => {
    try {
      const url = isStoreAdmin && currentStore 
        ? `/api/admin/categories?storeId=${currentStore.id}`
        : "/api/admin/categories"
      const response = await fetch(url)
      const data = await response.json()
      setCategories(data)
    } catch (error) {
      console.error("Error fetching categories:", error)
      toast.error("فشل في جلب الفئات")
    }
  }

  const fetchSubcategories = async (categoryId: string) => {
    try {
      const response = await fetch(`/api/admin/categories/${categoryId}/subcategories`)
      const data = await response.json()
      setSubcategories(data)
    } catch (error) {
      console.error("Error fetching subcategories:", error)
      toast.error("فشل في جلب الفئات الفرعية")
    }
  }

  const fetchStores = async () => {
    try {
      const response = await fetch("/api/admin/stores")
      const data = await response.json()
      setStores(data)
    } catch (error) {
      console.error("Error fetching stores:", error)
      toast.error("فشل في جلب المتاجر")
    }
  }

  const handleExport = async () => {
    try {
      const response = await fetch("/api/admin/products/export");
      if (!response.ok) {
        throw new Error("Failed to export products");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `products_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success("Products exported successfully!");
    } catch (error) {
      console.error("Error exporting products:", error);
      toast.error("Failed to export products");
    }
  };

  const handleMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Create object URL for preview
    const objectUrl = URL.createObjectURL(file)
    setMainImagePreview(objectUrl)

    // Upload the file
    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", file)
    formData.append("type", "products")

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to upload image")
      }

      const data = await response.json()
      setFormData(prev => ({ ...prev, image: data.url }))
      toast.success("Main image uploaded successfully")
    } catch (error) {
      console.error("Error uploading image:", error)
      toast.error(error instanceof Error ? error.message : "Failed to upload image")
      setMainImagePreview(null)
    } finally {
      setIsUploading(false)
    }
  }

  const handleAdditionalImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Create object URL for preview
    const objectUrl = URL.createObjectURL(file)
    const newPreviews = [...additionalImagePreviews]
    newPreviews[index] = objectUrl
    setAdditionalImagePreviews(newPreviews)

    // Upload the file
    setIsUploading(true)
    const uploadFormData = new FormData()
    uploadFormData.append("file", file)
    uploadFormData.append("type", "products")

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to upload image")
      }

      const data = await response.json()
      // Update the form state with the new image URL
      const newAdditionalImages = [...formData.additionalImages]
      newAdditionalImages[index] = data.url
      setFormData(prev => ({ ...prev, additionalImages: newAdditionalImages }))
      toast.success("Additional image uploaded successfully")
    } catch (error) {
      console.error("Error uploading image:", error)
      toast.error(error instanceof Error ? error.message : "Failed to upload image")
      const newPreviews = [...additionalImagePreviews]
      newPreviews[index] = ""
      setAdditionalImagePreviews(newPreviews)
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemoveMainImage = () => {
    setMainImagePreview(null)
    setFormData(prev => ({ ...prev, image: "" }))
    if (mainImageInputRef.current) {
      mainImageInputRef.current.value = ""
    }
  }

  const handleRemoveAdditionalImage = (index: number) => {
    // Remove image from preview
    const newPreviews = [...additionalImagePreviews]
    newPreviews.splice(index, 1)
    setAdditionalImagePreviews(newPreviews)

    // Remove image from form data
    const newImages = [...formData.additionalImages]
    newImages.splice(index, 1)
    setFormData(prev => ({ ...prev, additionalImages: newImages }))

    // Reset input if it exists
    if (additionalImageInputRefs.current[index]) {
      additionalImageInputRefs.current[index]!.value = ""
    }
  }

  const addAdditionalImageField = () => {
    setFormData(prev => ({
      ...prev, 
      additionalImages: [...prev.additionalImages, ""]
    }))
    setAdditionalImagePreviews(prev => [...prev, ""])
    additionalImageInputRefs.current = [...additionalImageInputRefs.current, null]
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // Perform validation for required fields
      if (!formData.name || !formData.description || !formData.price || !formData.categoryId || !formData.brand) {
        toast.error("Please fill in all required fields")
        return
      }

      // Image is required for new products, but not for editing existing ones
      if (!editingProduct && !formData.image) {
        toast.error("Please upload a main product image")
        return
      }

      // Filter out empty additional images
      const filteredAdditionalImages = formData.additionalImages.filter(url => url.trim() !== "")

      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products"
      const method = editingProduct ? "PUT" : "POST"

      const storeId = isStoreAdmin ? currentStore?.id : selectedStoreId
      if (!storeId) {
        toast.error("Please select a store.")
        return
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price) || 0,
          discount: parseInt(formData.discount) || 0,
          additionalImages: filteredAdditionalImages,
          subcategoryId: formData.subcategoryId || null,
          storeId: storeId
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Failed to save product" }))
        throw new Error(errorData.error || "Failed to save product")
      }

      toast.success(`Product ${editingProduct ? "updated" : "created"} successfully`)
      setIsDialogOpen(false)
      fetchProducts()
      resetForm()
    } catch (error) {
      console.error("Error saving product:", error)
      toast.error(error instanceof Error ? error.message : "Failed to save product")
    }
  }

  const resetForm = () => {
    setEditingProduct(null)
    setFormData({
      name: "",
      description: "",
      price: "",
      image: "",
      additionalImages: [],
      categoryId: "",
      subcategoryId: "",
      brand: "",
      inStock: true,
      isNew: false,
      discount: "0",
    })
    setMainImagePreview(null)
    setAdditionalImagePreviews([])
    setSelectedStoreId("")
    if (mainImageInputRef.current) {
      mainImageInputRef.current.value = ""
    }
    additionalImageInputRefs.current = []
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return

    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete product")

      toast.success("Product deleted successfully")
      fetchProducts()
    } catch (error) {
      console.error("Error deleting product:", error)
      toast.error("Failed to delete product")
    }
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      image: product.image,
      additionalImages: product.productImages.map(img => img.url),
      categoryId: product.category.id,
      subcategoryId: product.subcategory?.id || "",
      brand: product.brand,
      inStock: product.inStock,
      isNew: product.isNew,
      discount: product.discount.toString(),

    })
    if (!isStoreAdmin) {
      setSelectedStoreId(product.store.id)
    }
    setIsDialogOpen(true)
  }

  // Filter and sort products
  const filteredProducts = products
    .filter(
      (product) =>
        (searchTerm === "" ||
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.brand.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (selectedCategory === "all" || product.category.name === selectedCategory) &&
        (selectedStatus === "all" || product.inStock.toString() === selectedStatus),
    )
    .sort((a, b) => {
      const fieldA = a[sortField as keyof typeof a]
      const fieldB = b[sortField as keyof typeof b]

      if (typeof fieldA === "string" && typeof fieldB === "string") {
        return sortDirection === "asc" ? fieldA.localeCompare(fieldB) : fieldB.localeCompare(fieldA)
      } else {
        return sortDirection === "asc" ? Number(fieldA) - Number(fieldB) : Number(fieldB) - Number(fieldA)
      }
    })

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const CategorySelect = () => (
    <div className="space-y-2">
      <Label htmlFor="category">الفئة *</Label>
      <Select
        value={formData.categoryId}
        onValueChange={(value) => {
          setFormData({ ...formData, categoryId: value, subcategoryId: "" })
          fetchSubcategories(value)
        }}
      >
        <SelectTrigger>
          <SelectValue placeholder="اختر الفئة" />
        </SelectTrigger>
        <SelectContent>
          {categories.map((category) => (
            <SelectItem key={category.id} value={category.id}>
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">المنتجات</h1>
        <div className="flex gap-2">
          <Button 
            onClick={handleExport}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            تصدير إكسل
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                إضافة منتج
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl">
                {editingProduct ? "تعديل المنتج" : "إضافة منتج جديد"}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                املأ تفاصيل المنتج أدناه. الحقول المميزة بـ * مطلوبة.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                  {!isStoreAdmin && (
                    <div className="space-y-2">
                      <Label htmlFor="store">المتجر *</Label>
                      <Select
                        value={selectedStoreId}
                        onValueChange={setSelectedStoreId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر المتجر" />
                        </SelectTrigger>
                        <SelectContent>
                          {stores.map((store) => (
                            <SelectItem key={store.id} value={store.id}>
                              {store.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="name">اسم المنتج *</Label>
                    <Input
                      id="name"
                      placeholder="أدخل اسم المنتج"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">السعر *</Label>
                    <Input
                      id="price"
                      type="number"
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      className="w-full"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">الفئة *</Label>
                    <Select
                      value={formData.categoryId}
                      onValueChange={(value) => {
                        setFormData({ ...formData, categoryId: value, subcategoryId: "" })
                        fetchSubcategories(value)
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="اختر الفئة" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subcategory">الفئة الفرعية</Label>
                    <Select
                      value={formData.subcategoryId}
                      onValueChange={(value) => setFormData({ ...formData, subcategoryId: value })}
                      disabled={!formData.categoryId || subcategories.length === 0}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="اختر الفئة الفرعية (اختياري)" />
                      </SelectTrigger>
                      <SelectContent>
                        {subcategories.map((subcategory) => (
                          <SelectItem key={subcategory.id} value={subcategory.id}>
                            {subcategory.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="brand">العلامة التجارية *</Label>
                    <Input
                      id="brand"
                      placeholder="أدخل اسم العلامة التجارية"
                      value={formData.brand}
                      onChange={(e) =>
                        setFormData({ ...formData, brand: e.target.value })
                      }
                      className="w-full"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="discount">الخصم (%)</Label>
                    <Input
                      id="discount"
                      type="number"
                      placeholder="0"
                      min="0"
                      max="100"
                      value={formData.discount}
                      onChange={(e) =>
                        setFormData({ ...formData, discount: e.target.value })
                      }
                      className="w-full"
                    />
                  </div>

                  <div className="flex gap-6">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="inStock"
                        className="w-4 h-4 rounded border-gray-300"
                        checked={formData.inStock}
                        onChange={(e) =>
                          setFormData({ ...formData, inStock: e.target.checked })
                        }
                      />
                      <Label htmlFor="inStock" className="text-sm font-medium">متوفر</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="isNew"
                        className="w-4 h-4 rounded border-gray-300"
                        checked={formData.isNew}
                        onChange={(e) =>
                          setFormData({ ...formData, isNew: e.target.checked })
                        }
                      />
                      <Label htmlFor="isNew" className="text-sm font-medium">منتج جديد</Label>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-4">
                    <Label className="text-sm font-medium">
                      صورة المنتج الرئيسية {editingProduct ? "" : "*"}
                      <span className="text-xs text-muted-foreground ml-2">
                        PNG, JPG, WEBP أو GIF (حد أقصى 5 ميجابايت)
                      </span>
                    </Label>
                    
                    {mainImagePreview ? (
                      <div className="relative aspect-square w-full border rounded-lg overflow-hidden bg-gray-50">
                        <img 
                          src={mainImagePreview} 
                          alt="Product preview" 
                          className="object-contain w-full h-full"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2"
                          onClick={handleRemoveMainImage}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div 
                        className="aspect-square w-full border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => mainImageInputRef.current?.click()}
                      >
                        <div className="rounded-full bg-gray-100 p-2">
                          <ImageIcon className="h-6 w-6 text-gray-400" />
                        </div>
                        <p className="text-sm font-medium">انقر لتحميل الصورة الرئيسية</p>
                        {!editingProduct && (
                          <p className="text-xs text-red-500">مطلوب للمنتجات الجديدة</p>
                        )}
                      </div>
                    )}
                    
                    <input
                      ref={mainImageInputRef}
                      type="file"
                      id="main-image"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={handleMainImageUpload}
                      disabled={isUploading}
                    />
                  </div>

                  <div className="space-y-4">
                    <Label className="text-sm font-medium">
                      صور إضافية
                      <span className="text-xs text-muted-foreground ml-2">
                        صور معرض المنتج الاختيارية
                      </span>
                    </Label>
                    
                    <div className="grid grid-cols-2 gap-4">
                      {additionalImagePreviews.map((preview, index) => (
                        <div key={index} className="space-y-2">
                          {preview ? (
                            <div className="relative aspect-square w-full border rounded-lg overflow-hidden bg-gray-50">
                              <img 
                                src={preview} 
                                alt={`Product image ${index + 1}`} 
                                className="object-contain w-full h-full"
                              />
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute top-2 right-2"
                                onClick={() => handleRemoveAdditionalImage(index)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <div 
                              className="aspect-square w-full border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-gray-50 transition-colors"
                              onClick={() => additionalImageInputRefs.current[index]?.click()}
                            >
                              <div className="rounded-full bg-gray-100 p-2">
                                <ImageIcon className="h-4 w-4 text-gray-400" />
                              </div>
                              <p className="text-xs font-medium">إضافة صورة {index + 1}</p>
                            </div>
                          )}
                          <input
                            ref={el => {
                              additionalImageInputRefs.current[index] = el;
                              return undefined;
                            }}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) => handleAdditionalImageUpload(e, index)}
                            disabled={isUploading}
                          />
                        </div>
                      ))}

                      {/* Add more images button */}
                      <Button
                        type="button"
                        variant="outline"
                        className="aspect-square w-full border-dashed flex flex-col items-center justify-center gap-2"
                        onClick={addAdditionalImageField}
                      >
                        <Plus className="h-5 w-5" />
                        <span className="text-xs font-medium">إضافة صورة</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="description">الوصف *</Label>
                <Textarea
                  id="description"
                  placeholder="أدخل وصف المنتج"
                  className="min-h-[120px] w-full"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  required
                />
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false)
                    resetForm()
                  }}
                >
                  إلغاء
                </Button>
                <Button type="submit" disabled={isUploading}>
                  {isUploading ? "جاري التحميل..." : editingProduct ? "تحديث المنتج" : "إضافة المنتج"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الإجراءات</TableHead>
              <TableHead>المخزون</TableHead>
              <TableHead>السعر</TableHead>
              <TableHead>العلامة التجارية</TableHead>
              <TableHead>الفئة</TableHead>
              <TableHead>الاسم</TableHead>
              <TableHead>الصورة</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(product)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(product.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                </TableCell>
                <TableCell>
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      product.inStock
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {product.inStock ? "متوفر" : "غير متوفر"}
                  </span>
                </TableCell>
                <TableCell>{product.price.toLocaleString()} da</TableCell>
                <TableCell>{product.brand}</TableCell>
                <TableCell>{product.category.name}</TableCell>
                <TableCell>{product.name}</TableCell>
                <TableCell>
                  {product.image ? (
                    <div className="h-10 w-10 rounded overflow-hidden">
                      <img 
                        src={getImageSrc(product.image)} 
                        alt={product.name} 
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-10 w-10 bg-gray-100 rounded flex items-center justify-center">
                      <ImageIcon className="h-5 w-5 text-gray-400" />
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

