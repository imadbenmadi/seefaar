"use client"

import { ReactNode, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "./AuthContext"

interface ConfirmateurPermissions {
  canConfirmOrders: boolean
  canManageWithdrawals: boolean
  canViewReports: boolean
}

interface ProtectedRouteProps {
  children: ReactNode
  adminOnly?: boolean
  confirmateurOnly?: boolean
  requiredPermissions?: (keyof ConfirmateurPermissions)[]
}

export default function ProtectedRoute({ 
  children,
  adminOnly = false,
  confirmateurOnly = false,
  requiredPermissions
}: ProtectedRouteProps) {
  const { user, loading, checkAuth } = useAuth()
  const router = useRouter()

  useEffect(() => {
    const verify = async () => {
      // If not already loaded, try to verify auth status
      if (loading) {
        const isAuthenticated = await checkAuth()
        if (!isAuthenticated) {
          router.push("/login")
        }
      } else if (!user) {
        // If done loading and no user, redirect to login
        router.push("/login")
      } else if (adminOnly) {
        // Do not merge super admin with store admin authorization
        if (user.role === "SUPER_ADMIN") {
          router.push("/super-admin/dashboard")
          return
        }
        if (!user.isAdmin) {
          router.push("/")
          return
        }
      } else if (confirmateurOnly && user.role !== "CONFIRMATEUR" && !user.isAdmin) {
        // If admin only route but user is not admin
        router.push("/")
      } else if (requiredPermissions && user.role === "CONFIRMATEUR" && !user.isAdmin) {
        // Check if confirmateur has required permissions - allow admins to bypass this check
        const permissions = user.confirmateurPermissions || {
          canConfirmOrders: false,
          canManageWithdrawals: false,
          canViewReports: false
        }
        
        const hasAllPermissions = requiredPermissions.every(
          (permission) => permissions[permission] === true
        )
        
        if (!hasAllPermissions) {
          console.log("User lacks required permissions:", requiredPermissions)
          router.push("/confirmateur")
        }
      }
    }

    verify()
  }, [user, loading, router, checkAuth, adminOnly, confirmateurOnly, requiredPermissions])

  // Show loading state if still checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  // If authenticated (and admin/confirmateur if required), show the protected content
  if (user && (!adminOnly || user.isAdmin || user.role === "SUPER_ADMIN") && (!confirmateurOnly || user.role === "CONFIRMATEUR" || user.isAdmin)) {
    return <>{children}</>
  }

  // Default loading state while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  )
} 