"use client"

import { useState, useEffect, useRef } from "react"
import { toast } from "react-toastify"
import { Plus, Pencil, Trash2, Upload, X, ImageIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAuth } from "@/components/auth/AuthContext"

interface Category {
  id: string
  name: string
  description: string | null
  image: string | null
  subcategories: { id: string; name: string }[]
  createdAt: string
  updatedAt: string
}

export default function CategoriesPage() {
  const { currentStore, isStoreAdmin } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
    subcategories: [""] // Array of subcategory names
  })
  const [isUploading, setIsUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    // Set preview URL when editing a category with an image
    if (editingCategory?.image) {
      setPreviewUrl(editingCategory.image)
    } else {
      setPreviewUrl(null)
    }
  }, [editingCategory])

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

  const handleEdit = (category: Category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      description: category.description || "",
      image: category.image || "",
      subcategories: category.subcategories.map(sub => sub.name).concat([""])
    })
    setPreviewUrl(category.image)
    setIsDialogOpen(true)
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Create object URL for preview
    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)

    // Upload the file
    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", file)
    formData.append("type", "categories")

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
      toast.success("تم رفع الصورة بنجاح")
    } catch (error) {
      console.error("Error uploading image:", error)
      toast.error(error instanceof Error ? error.message : "فشل في رفع الصورة")
      // Clear preview on error
      setPreviewUrl(null)
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemoveImage = () => {
    setPreviewUrl(null)
    setFormData(prev => ({ ...prev, image: "" }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate store context for creating categories
    if (!editingCategory && (!currentStore || !isStoreAdmin)) {
      toast.error("مطلوب سياق المتجر لإنشاء الفئات")
      return
    }
    
    try {
      const url = editingCategory 
        ? `/api/admin/categories/${editingCategory.id}`
        : "/api/admin/categories"
      
      const method = editingCategory ? "PUT" : "POST"

      const requestData: any = {
        ...formData,
        subcategories: formData.subcategories.filter(name => name.trim() !== "")
      }

      // Add storeId for new categories
      if (!editingCategory && currentStore) {
        requestData.storeId = currentStore.id
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to save category")
      }

      toast.success(`تم ${editingCategory ? "تحديث" : "إنشاء"} الفئة بنجاح`)
      setIsDialogOpen(false)
      fetchCategories()
      resetForm()
    } catch (error) {
      console.error("Error saving category:", error)
      toast.error(error instanceof Error ? error.message : "فشل في حفظ الفئة")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الفئة؟")) return

    try {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "فشل في حذف الفئة")
      }

      toast.success("تم حذف الفئة بنجاح")
      fetchCategories()
    } catch (error) {
      console.error("Error deleting category:", error)
      toast.error(error instanceof Error ? error.message : "فشل في حذف الفئة")
    }
  }

  const resetForm = () => {
    setEditingCategory(null)
    setFormData({
      name: "",
      description: "",
      image: "",
      subcategories: [""]
    })
    setPreviewUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  // Add subcategory field
  const addSubcategoryField = () => {
    setFormData(prev => ({
      ...prev,
      subcategories: [...prev.subcategories, ""]
    }))
  }

  // Remove subcategory field
  const removeSubcategoryField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      subcategories: prev.subcategories.filter((_, i) => i !== index)
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">الفئات</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              إضافة فئة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? "تعديل الفئة" : "إضافة فئة جديدة"}
              </DialogTitle>
              <DialogDescription>
                املأ تفاصيل الفئة أدناه. يمكنك إضافة فئات فرعية حسب الحاجة.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-1">
                  <Label htmlFor="name" className="text-sm font-medium">الاسم *</Label>
                  <Input
                    id="name"
                    placeholder="أدخل اسم الفئة"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="description" className="text-sm font-medium">الوصف</Label>
                  <Textarea
                    id="description"
                    placeholder="أدخل وصف الفئة"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="min-h-[100px] w-full"
                  />
                </div>

                {/* Category Image Upload */}
                <div className="space-y-4">
                  <Label className="text-sm font-medium">
                    صورة الفئة
                    <span className="text-xs text-muted-foreground ml-2">
                      PNG, JPG, WEBP أو GIF (حد أقصى 5 ميجابايت)
                    </span>
                  </Label>
                  
                  {previewUrl ? (
                    <div className="relative aspect-[3/2] w-full border rounded-lg overflow-hidden bg-gray-50">
                      <img 
                        src={previewUrl} 
                        alt="Category preview" 
                        className="object-contain w-full h-full"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={handleRemoveImage}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div 
                      className="aspect-[3/2] w-full border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <div className="rounded-full bg-gray-100 p-2">
                        <ImageIcon className="h-6 w-6 text-gray-400" />
                      </div>
                      <p className="text-sm font-medium">انقر لإضافة صورة للفئة</p>
                      <p className="text-xs text-muted-foreground">اختياري</p>
                    </div>
                  )}
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="image"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handleFileChange}
                    disabled={isUploading}
                  />
                </div>

                {/* Subcategories Section */}
                <div className="space-y-4">
                  <Label className="text-sm font-medium">
                    الفئات الفرعية
                    <span className="text-xs text-muted-foreground ml-2">
                      فئات فرعية اختيارية لهذه الفئة
                    </span>
                  </Label>
                  
                  <div className="space-y-3">
                    {formData.subcategories.map((subcategory, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          placeholder="أدخل اسم الفئة الفرعية"
                          value={subcategory}
                          onChange={(e) => {
                            const newSubcategories = [...formData.subcategories]
                            newSubcategories[index] = e.target.value
                            setFormData({ ...formData, subcategories: newSubcategories })
                          }}
                          className="w-full"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => removeSubcategoryField(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full border-dashed flex items-center justify-center gap-2"
                      onClick={addSubcategoryField}
                    >
                      <Plus className="h-4 w-4" />
                      <span className="text-sm font-medium">إضافة فئة فرعية</span>
                    </Button>
                  </div>
                </div>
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
                  {isUploading ? "جاري التحميل..." : editingCategory ? "تحديث" : "إنشاء"} الفئة
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الصورة</TableHead>
              <TableHead>الاسم</TableHead>
              <TableHead>الوصف</TableHead>
              <TableHead>الفئات الفرعية</TableHead>
              <TableHead>الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell>
                  {category.image ? (
                    <div className="h-10 w-10 rounded overflow-hidden">
                      <img 
                        src={category.image} 
                        alt={category.name} 
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-10 w-10 bg-gray-100 rounded flex items-center justify-center">
                      <ImageIcon className="h-5 w-5 text-gray-400" />
                    </div>
                  )}
                </TableCell>
                <TableCell>{category.name}</TableCell>
                <TableCell>{category.description || "-"}</TableCell>
                <TableCell>
                  {category.subcategories.map(sub => sub.name).join(", ") || "-"}
                </TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(category)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(category.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
} 