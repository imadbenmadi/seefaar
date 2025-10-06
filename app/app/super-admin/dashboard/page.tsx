"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Store, Users, ShoppingCart, Gift, Receipt, Wallet, LayoutDashboard } from "lucide-react"

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState({ stores: 0, users: 0, orders: 0 })

  useEffect(() => {
    const load = async () => {
      try {
        const [storesRes, usersRes, ordersRes] = await Promise.all([
          fetch('/api/super-admin/stores', { cache: 'no-store' }),
          fetch('/api/super-admin/users', { cache: 'no-store' }),
          fetch('/api/super-admin/orders', { cache: 'no-store' })
        ])
        const [stores, users, orders] = await Promise.all([
          storesRes.ok ? storesRes.json() : [],
          usersRes.ok ? usersRes.json() : [],
          ordersRes.ok ? ordersRes.json() : [],
        ])
        setStats({ stores: stores.length || 0, users: users.length || 0, orders: orders.length || 0 })
      } catch {}
    }
    load()
  }, [])

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <LayoutDashboard className="h-8 w-8 text-blue-600" />
            لوحة تحكم المشرف العام
          </h1>
          <p className="text-gray-600 mt-2">نظرة عامة على المتاجر والمستخدمين والطلبات</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المتاجر</CardTitle>
            <Store className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.stores}</div>
            <p className="text-xs text-muted-foreground">إجمالي المتاجر</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المستخدمون</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.users}</div>
            <p className="text-xs text-muted-foreground">إجمالي المستخدمين</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الطلبات</CardTitle>
            <ShoppingCart className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.orders}</div>
            <p className="text-xs text-muted-foreground">إجمالي الطلبات</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>إجراءات سريعة</CardTitle>
          <CardDescription>الانتقال إلى الأقسام الأهم</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/super-admin/offers">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Gift className="h-6 w-6" />
                إدارة العروض
              </Button>
            </Link>
            <Link href="/super-admin/receipts">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Receipt className="h-6 w-6" />
                مراجعة الإيصالات
              </Button>
            </Link>
            <Link href="/super-admin/baridi-mob">
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Wallet className="h-6 w-6" />
                إعدادات بريدي موب
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
