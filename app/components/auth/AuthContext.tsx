"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useRouter } from "next/navigation"
import { toast } from "react-toastify"

interface Store {
  id: string
  name: string
  subdomain: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
}

interface User {
  isAffiliate: User | null
  email: string
  firstName?: string
  lastName?: string
  isAdmin: boolean
  userId: string
  role: "ADMIN" | "CLIENT" | "SUPER_ADMIN"
  storeId?: string | null
  store?: Store | null
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string, storeContext?: string) => Promise<boolean>
  logout: () => Promise<void>
  checkAuth: () => Promise<boolean>
  register: (userData: RegisterData, storeContext?: string) => Promise<boolean>
  isStoreAdmin: boolean
  currentStore: Store | null
}

interface RegisterData {
  firstName: string
  lastName: string
  email: string
  phone: string
  password: string
}

const AuthContext = createContext<AuthContextType | null>(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const router = useRouter()

  // Computed values for store context
  // Super admin is NOT treated as store admin
  const isStoreAdmin = user?.role === 'ADMIN' && !!user?.storeId
  const currentStore = user?.role === 'ADMIN' ? (user?.store || null) : null

  const checkAuth = async (): Promise<boolean> => {
    try {
      const response = await fetch("/api/auth/check")
      if (!response.ok) {
        setUser(null)
        return false
      }
      
      const data = await response.json()
      
      // Set user data from response
      if (data.user) {
        setUser(data.user)
        return true
      }
      
      setUser(null)
      return false
    } catch (error) {
      console.error("Auth check error:", error)
      setUser(null)
      return false
    } finally {
      setLoading(false)
    }
  }

  const login = async (email: string, password: string, storeContext?: string): Promise<boolean> => {
    setLoading(true)
    try {
      console.log("Attempting login for:", email, "in store context:", storeContext)
      
      const requestBody: any = { email, password }
      if (storeContext) {
        requestBody.storeId = storeContext
      }

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      })

      const data = await response.json()
      console.log("Login response status:", response.status)

      if (!response.ok) {
        toast.error(data.message || "Login failed")
        return false
      }

      toast.success("Login successful")
    
      
      // Set user data from response
      if (data.user) {
        console.log("Setting user data from response:", data.user.email)
        setUser(data.user)

        // Handle redirect based on response
        if (data.redirectUrl) {
          setTimeout(() => {
            window.location.href = data.redirectUrl
          }, 1000)
        }
      }
      
      return true
    } catch (error) {
      console.error("Login error:", error)
      toast.error(error instanceof Error ? error.message : "Login failed")
      return false
    } finally {
      setLoading(false)
    }
  }

  const register = async (userData: RegisterData, storeContext?: string): Promise<boolean> => {
    setLoading(true)
    try {
      const requestBody: any = { ...userData }
      if (storeContext) {
        requestBody.storeId = storeContext
      }

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.message || "Registration failed")
        return false
      }

      toast.success("Registration successful")
      return true
    } catch (error) {
      console.error("Registration error:", error)
      toast.error(error instanceof Error ? error.message : "Registration failed")
      return false
    } finally {
      setLoading(false)
    }
  }

  const logout = async (): Promise<void> => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      setUser(null)
      toast.success("Logged out successfully")
      router.push("/login")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  useEffect(() => {
    checkAuth()
  }, [])

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      logout, 
      checkAuth, 
      register, 
      isStoreAdmin,
      currentStore
    }}>
      {children}
    </AuthContext.Provider>
  )
} 