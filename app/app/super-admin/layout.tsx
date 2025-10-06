"use client"

import Link from "next/link"
import { ReactNode, useState } from "react"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth/AuthContext"
import {
  LayoutDashboard,
  Store,
  Users,
  ShoppingCart,
  Gift,
  Receipt,
  Wallet,
  Settings,
  Menu,
  X,
  LogOut,
} from "lucide-react"

const navItems = [
  { label: "لوحة التحكم", href: "/super-admin/dashboard", icon: LayoutDashboard },
  { label: "المتاجر", href: "/super-admin/stores", icon: Store },
  { label: "المستخدمون", href: "/super-admin/users", icon: Users },
  { label: "الطلبات", href: "/super-admin/orders", icon: ShoppingCart },
  { label: "العروض", href: "/super-admin/offers", icon: Gift },
  { label: "الإيصالات", href: "/super-admin/receipts", icon: Receipt },
  { label: "بريدي موب", href: "/super-admin/baridi-mob", icon: Wallet },
  { label: "طلبات التطبيقات", href: "/super-admin/mobile-app-requests", icon: Settings },
]

export default function SuperAdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const { logout } = useAuth()

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50">
      {/* Top bar (mobile) */}
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between bg-white border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <Button size="icon" variant="outline" onClick={() => setOpen(!open)}>
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
          <span className="font-bold">المشرف العام</span>
        </div>
        <Button variant="ghost" onClick={logout} className="text-red-600">
          <LogOut className="h-4 w-4 ml-2" />
          تسجيل الخروج
        </Button>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed lg:static top-0 right-0 z-40 h-full w-64 bg-white border-r shadow-sm transform transition-transform duration-300 flex flex-col",
            open ? "translate-x-0" : "translate-x-full lg:translate-x-0"
          )}
        >
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold">المشرف العام</h2>
            <p className="text-xs text-gray-500 mt-1">إعدادات المنصة العامة</p>
          </div>
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const active = pathname.startsWith(item.href)
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                    active
                      ? "bg-blue-50 text-blue-700 border border-blue-200"
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  )}
                  onClick={() => setOpen(false)}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
          <div className="mt-auto p-3 border-t">
            <Button variant="outline" className="w-full justify-start text-red-600" onClick={logout}>
              <LogOut className="h-4 w-4 ml-2" />
              تسجيل الخروج
            </Button>
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 lg:mr-64 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  )
}