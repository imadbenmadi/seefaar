"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Store,
  Palette,
  User,
  Mail,
  Lock,
  Globe,
  Check,
  Eye,
  EyeOff,
  Upload,
  X
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { cn, getStoreDisplayUrl } from "@/lib/utils"
import { useAuth } from "@/components/auth/AuthContext"

const colorPresets = [
  {
    name: "حلم بنفسجي",
    primary: "#7c3aed",
    secondary: "#a855f7",
    accent: "#ec4899"
  },
  {
    name: "أزرق المحيط",
    primary: "#0ea5e9",
    secondary: "#3b82f6",
    accent: "#06b6d4"
  },
  {
    name: "أخضر الغابة",
    primary: "#059669",
    secondary: "#10b981",
    accent: "#34d399"
  },
  {
    name: "غروب برتقالي",
    primary: "#ea580c",
    secondary: "#f97316",
    accent: "#fb923c"
  },
  {
    name: "ذهب وردي",
    primary: "#e11d48",
    secondary: "#f43f5e",
    accent: "#fb7185"
  },
  {
    name: "أسود منتصف الليل",
    primary: "#374151",
    secondary: "#4b5563",
    accent: "#6b7280"
  }
]

interface StoreFormData {
  storeName: string
  subdomain: string
  description: string
  adminEmail: string
  adminPassword: string
  confirmPassword: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  logo: File | null


}

export default function CreateStorePage() {
  const router = useRouter()
  const { toast } = useToast()
  const { login } = useAuth()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [subdomainAvailable, setSubdomainAvailable] = useState<boolean | null>(null)
  const [checkingSubdomain, setCheckingSubdomain] = useState(false)

  const [formData, setFormData] = useState<StoreFormData>({
    storeName: "",
    subdomain: "",
    description: "",
    adminEmail: "",
    adminPassword: "",
    confirmPassword: "",
    primaryColor: "#7c3aed",
    secondaryColor: "#a855f7",
    accentColor: "#ec4899",
    logo: null,

    
  })

  const steps = [
    {
      id: 1,
      title: "تفاصيل المتجر",
      description: "المعلومات الأساسية عن متجرك"
    },
    {
      id: 2,
      title: "حساب المدير",
      description: "أنشئ بيانات اعتماد المدير"
    },
    {
      id: 3,
      title: "العلامة التجارية",
      description: "خصص مظهر متجرك"
    },
    {
      id: 4,
      title: "المميزات",
      description: "تكوين مميزات المتجر"
    }
  ]

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return formData.storeName.trim() !== "" && 
               formData.subdomain.trim() !== "" && 
               subdomainAvailable === true
      case 2:
        return formData.adminEmail.trim() !== "" && 
               formData.adminPassword.length >= 6 && 
               formData.adminPassword === formData.confirmPassword
      case 3:
        return formData.primaryColor !== "" && 
               formData.secondaryColor !== "" && 
               formData.accentColor !== ""
      case 4:
        return true // Features step is optional
      default:
        return false
    }
  }

  const checkSubdomainAvailability = async (subdomain: string) => {
    if (!subdomain || subdomain.length < 3) {
      setSubdomainAvailable(null)
      return
    }

    setCheckingSubdomain(true)
    try {
      const response = await fetch(`/api/stores/check/${subdomain}`)
      setSubdomainAvailable(!response.ok) // Available if store doesn't exist (404)
    } catch (error) {
      console.error('Error checking subdomain:', error)
      setSubdomainAvailable(null)
    } finally {
      setCheckingSubdomain(false)
    }
  }

  const updateFormData = (field: keyof StoreFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    if (field === 'subdomain') {
      checkSubdomainAvailability(value)
    }
  }

  const selectColorPreset = (preset: typeof colorPresets[0]) => {
    setFormData(prev => ({
      ...prev,
      primaryColor: preset.primary,
      secondaryColor: preset.secondary,
      accentColor: preset.accent
    }))
  }

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length))
    } else {
      toast({
        title: "Please complete required fields",
        description: "Fill in all required information before proceeding.",
        variant: "destructive"
      })
    }
  }

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
  }

  const handleSubmit = async () => {
    if (!validateStep(4)) {
      toast({
        title: "Invalid form data",
        description: "Please check all fields and try again.",
        variant: "destructive"
      })
      return
    }

    setIsLoading(true)
    try {
      // Step 1: Create the store
      const response = await fetch('/api/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create store')
      }
      
      toast({
        title: "Store created successfully!",
        description: `Your store "${formData.storeName}" is now live at ${getStoreDisplayUrl(formData.subdomain)}`,
        duration: 5000
      })

      // Step 2: Automatically log in the user with the store context
      const loginSuccess = await login(formData.adminEmail, formData.adminPassword, data.store.id)
      
      if (loginSuccess) {
        // Redirect to store dashboard
        router.push(`/admin/dashboard`)
      } else {
        // If auto-login fails, redirect to store login page
        toast({
          title: "Store created successfully!",
          description: "Please log in to access your store dashboard.",
          duration: 5000
        })
        router.push(`/admin/login`)
      }
    } catch (error) {
      console.error('Error creating store:', error)
      toast({
        title: "Error creating store",
        description: error instanceof Error ? error.message : "Something went wrong. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({
          title: "File too large",
          description: "Please choose a file smaller than 2MB.",
          variant: "destructive"
        })
        return
      }
      setFormData(prev => ({ ...prev, logo: file }))
    }
  }

  const removeLogo = () => {
    setFormData(prev => ({ ...prev, logo: null }))
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="storeName">Store Name *</Label>
              <Input
                id="storeName"
                placeholder="My Awesome Store"
                value={formData.storeName}
                onChange={(e) => updateFormData('storeName', e.target.value)}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="subdomain">رابط المتجر *</Label>
              <div className="flex mt-2">
                <Input
                  id="subdomain"
                  placeholder="متجري"
                  value={formData.subdomain}
                  onChange={(e) => updateFormData('subdomain', e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                  className="rounded-r-none"
                />
                <div className="bg-gray-100 border border-l-0 px-3 py-2 text-sm text-gray-600 rounded-r-md flex items-center">
                  .seefaar.com
                </div>
              </div>
              {formData.subdomain && (
                <div className="mt-2 flex items-center space-x-2">
                  {checkingSubdomain && (
                    <div className="text-sm text-gray-500">يتحقق من التوفر...</div>
                  )}
                  {!checkingSubdomain && subdomainAvailable === true && (
                    <div className="flex items-center text-sm text-green-600">
                      <Check className="w-4 h-4 mr-1" />
                      متاح
                    </div>
                  )}
                  {!checkingSubdomain && subdomainAvailable === false && (
                    <div className="flex items-center text-sm text-red-600">
                      <X className="w-4 h-4 mr-1" />
                      غير متاح
                    </div>
                  )}
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="description">وصف المتجر</Label>
              <Textarea
                id="description"
                placeholder="وصف ما يبيعه المتجر"
                value={formData.description}
                onChange={(e) => updateFormData('description', e.target.value)}
                className="mt-2"
                rows={3}
              />
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="adminEmail">البريد الإلكتروني للمدير *</Label>
              <Input
                id="adminEmail"
                type="email"
                placeholder="مدير@مثال.com"
                value={formData.adminEmail}
                onChange={(e) => updateFormData('adminEmail', e.target.value)}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="adminPassword">كلمة المرور للمدير *</Label>
              <div className="relative mt-2">
                <Input
                  id="adminPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="كلمة المرور"
                  value={formData.adminPassword}
                  onChange={(e) => updateFormData('adminPassword', e.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                يجب أن تكون كلمة المرور على الأقل 6 أحرف
              </div>
            </div>

            <div>
              <Label htmlFor="confirmPassword">تأكيد كلمة المرور *</Label>
              <div className="relative mt-2">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
              {formData.confirmPassword && formData.adminPassword !== formData.confirmPassword && (
                <div className="text-xs text-red-600 mt-1">
                  Passwords do not match
                </div>
              )}
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            {/* Logo Upload */}
            <div>
              <Label>Store Logo</Label>
              <div className="mt-2">
                {formData.logo ? (
                  <div className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                      <img
                        src={URL.createObjectURL(formData.logo)}
                        alt="Logo preview"
                        className="w-14 h-14 object-contain rounded"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{formData.logo.name}</div>
                      <div className="text-sm text-gray-500">
                        {(formData.logo.size / 1024 / 1024).toFixed(2)} MB
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={removeLogo}
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                    <div className="text-sm text-gray-600 mb-2">
                      Click to upload your logo or drag and drop
                    </div>
                    <div className="text-xs text-gray-500">
                      PNG, JPG up to 2MB
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Color Presets */}
            <div>
              <Label>Color Presets</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                {colorPresets.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => selectColorPreset(preset)}
                    className={cn(
                      "p-3 rounded-lg border-2 transition-all hover:scale-105",
                      formData.primaryColor === preset.primary 
                        ? "border-green-500 bg-green-50" 
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <div className="flex space-x-1 mb-2">
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: preset.primary }}
                      />
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: preset.secondary }}
                      />
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: preset.accent }}
                      />
                    </div>
                    <div className="text-xs font-medium text-gray-700">{preset.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Colors */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="primaryColor">Primary Color</Label>
                <div className="flex mt-2">
                  <input
                    type="color"
                    id="primaryColor"
                    value={formData.primaryColor}
                    onChange={(e) => updateFormData('primaryColor', e.target.value)}
                    className="w-12 h-10 border border-gray-300 rounded-l-md"
                  />
                  <Input
                    value={formData.primaryColor}
                    onChange={(e) => updateFormData('primaryColor', e.target.value)}
                    className="rounded-l-none"
                    placeholder="#000000"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="secondaryColor">Secondary Color</Label>
                <div className="flex mt-2">
                  <input
                    type="color"
                    id="secondaryColor"
                    value={formData.secondaryColor}
                    onChange={(e) => updateFormData('secondaryColor', e.target.value)}
                    className="w-12 h-10 border border-gray-300 rounded-l-md"
                  />
                  <Input
                    value={formData.secondaryColor}
                    onChange={(e) => updateFormData('secondaryColor', e.target.value)}
                    className="rounded-l-none"
                    placeholder="#000000"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="accentColor">Accent Color</Label>
                <div className="flex mt-2">
                  <input
                    type="color"
                    id="accentColor"
                    value={formData.accentColor}
                    onChange={(e) => updateFormData('accentColor', e.target.value)}
                    className="w-12 h-10 border border-gray-300 rounded-l-md"
                  />
                  <Input
                    value={formData.accentColor}
                    onChange={(e) => updateFormData('accentColor', e.target.value)}
                    className="rounded-l-none"
                    placeholder="#000000"
                  />
                </div>
              </div>
            </div>

            {/* Color Preview */}
            <div className="p-4 rounded-lg border" style={{ backgroundColor: formData.primaryColor + '10' }}>
              <div className="text-sm font-medium mb-2">Preview</div>
              <div className="flex space-x-2">
                <Button 
                  size="sm" 
                  style={{ backgroundColor: formData.primaryColor }}
                  className="text-white"
                >
                  Primary
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  style={{ 
                    borderColor: formData.secondaryColor,
                    color: formData.secondaryColor 
                  }}
                >
                  Secondary
                </Button>
                <Badge style={{ backgroundColor: formData.accentColor }}>
                  Accent
                </Badge>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            {/* Summary */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="font-medium mb-3">Store Summary</div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Store Name:</span>
                  <span className="font-medium">{formData.storeName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">URL:</span>
                  <span className="font-medium">{getStoreDisplayUrl(formData.subdomain)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Admin Email:</span>
                  <span className="font-medium">{formData.adminEmail}</span>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-pink-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  العودة للرئيسية
                </Link>
              </Button>
              <div className="flex items-center space-x-2">
                <Store className="w-6 h-6 text-green-600" />
                <span className="text-xl font-bold text-gray-900">  في ثوانٍ أنشئ متجرك</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium",
                    currentStep >= step.id 
                      ? "bg-green-600 text-white" 
                      : "bg-gray-200 text-gray-600"
                  )}>
                    {currentStep > step.id ? <Check className="w-5 h-5" /> : step.id}
                  </div>
                  <div className="ml-3 hidden md:block">
                    <div className={cn(
                      "text-sm font-medium",
                      currentStep >= step.id ? "text-green-600" : "text-gray-500"
                    )}>
                      {step.title}
                    </div>
                    <div className="text-xs text-gray-500">{step.description}</div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={cn(
                      "w-12 h-0.5 ml-6 mr-6",
                      currentStep > step.id ? "bg-green-600" : "bg-gray-200"
                    )} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Main Form */}
          <Card>
            <CardHeader>
              <CardTitle>{steps[currentStep - 1].title}</CardTitle>
              <CardDescription>{steps[currentStep - 1].description}</CardDescription>
            </CardHeader>
            <CardContent>
              {renderStepContent()}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6 mt-6 border-t">
                <Button
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                >
                  السابق
                </Button>
                
                {currentStep < steps.length ? (
                  <Button
                    onClick={nextStep}
                    disabled={!validateStep(currentStep)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    التالي
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={isLoading || !validateStep(currentStep)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isLoading ? "جاري إنشاء المتجر..." : "إنشاء المتجر"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
} 