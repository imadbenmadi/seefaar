"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/components/auth/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Store, Lock, Mail, Eye, EyeOff } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface StoreData {
  id: string
  name: string
  subdomain: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
}

export default function StoreAdminLogin() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [store, setStore] = useState<StoreData | null>(null)
  const [storeLoading, setStoreLoading] = useState(true)
  
  const { login, user } = useAuth()
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  
  const subdomain = params.subdomain as string

  useEffect(() => {
    // Check if store exists
    const checkStore = async () => {
      try {
        const response = await fetch(`/api/stores/check/${subdomain}`)
        if (response.ok) {
          const storeData = await response.json()
          setStore(storeData.store)
        } else {
          router.push('/store-not-found')
        }
      } catch (error) {
        console.error('Error checking store:', error)
        router.push('/store-not-found')
      } finally {
        setStoreLoading(false)
      }
    }

    if (subdomain) {
      checkStore()
    }
  }, [subdomain, router])

  useEffect(() => {
    // Redirect if already logged in as store admin
    if (user && user.storeId === store?.id && user.role === 'ADMIN') {
      router.push(`/admin/dashboard`)
    }
  }, [user, store, router, subdomain])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      const success = await login(email, password, store?.id)
      if (success) {
        toast({
          title: "Login successful",
          description: "Welcome back to your store dashboard!",
        })
        router.push(`/admin/dashboard`)
      } else {
        setError("Invalid credentials. Please check your email and password.")
      }
    } catch (error) {
      setError("An error occurred during login. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (storeLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل المتجر...</p>
        </div>
      </div>
    )
  }

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Store className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">المتجر غير موجود</h1>
          <p className="text-gray-600">المتجر الذي تبحث عنه غير موجود.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          <div 
            className="w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: store.primaryColor }}
          >
            <Store className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">{store.name}</h2>
          <p className="mt-2 text-sm text-gray-600">
            تسجيل دخول مدير المتجر
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-center">مرحباً بعودتك</CardTitle>
            <CardDescription className="text-center">
              سجل الدخول لإدارة متجرك
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">عنوان البريد الإلكتروني</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="أدخل بريدك الإلكتروني"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="أدخل كلمة المرور"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-3 h-4 w-4 text-gray-400 hover:text-gray-600"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full"
                disabled={isLoading}
                style={{ backgroundColor: store.primaryColor }}
              >
                {isLoading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{" "}
                <button 
                  onClick={() => router.push(` /admin/register`)}
                  className="font-medium hover:underline"
                  style={{ color: store.primaryColor }}
                >
                  Create one
                </button>
              </p>
            </div>

            <div className="mt-4 text-center">
              <button 
                onClick={() => router.push(`/store/${subdomain}`)}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                ← Back to Store
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 