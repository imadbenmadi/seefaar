"use client"

import { useState, useEffect } from "react"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Download } from "lucide-react"
import { useAuth } from "@/components/auth/AuthContext"

interface User {
  id: string
  name: string
  email: string
  role: "ADMIN" | "CLIENT" | "CONFIRMATEUR"
  createdAt: string
  orders: {
    id: string
    totalAmount: number
  }[]
}

export default function UsersPage() {
  const { currentStore, isStoreAdmin } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [selectedRole, setSelectedRole] = useState<string>("all")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isPermissionDialogOpen, setIsPermissionDialogOpen] = useState(false)
  const [permissions, setPermissions] = useState({
    canConfirmOrders: false,
    canManageWithdrawals: false,
    canViewReports: false,
  })

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const url = isStoreAdmin && currentStore 
        ? `/api/admin/users?storeId=${currentStore.id}`
        : "/api/admin/users"
      const response = await fetch(url)
      const data = await response.json()
      setUsers(data)
    } catch (error) {
      console.error("Error fetching users:", error)
      toast.error("فشل في جلب المستخدمين")
    }
  }

  const handleExport = async () => {
    try {
      const response = await fetch("/api/admin/users/export");
      if (!response.ok) {
        throw new Error("Failed to export users");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `users_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success("تم تصدير المستخدمين بنجاح!");
    } catch (error) {
      console.error("Error exporting users:", error);
      toast.error("فشل في تصدير المستخدمين");
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: newRole }),
      })

      if (!response.ok) throw new Error("Failed to update user role")

      toast.success("تم تحديث دور المستخدم بنجاح")
      fetchUsers()
    } catch (error) {
      console.error("Error updating user role:", error)
      toast.error("فشل في تحديث دور المستخدم")
    }
  }

  const getTotalSpent = (orders: { totalAmount: number }[]) => {
    return orders.reduce((sum, order) => sum + order.totalAmount, 0)
  }

  const filteredUsers = users.filter(
    (user) => selectedRole === "all" || user.role === selectedRole
  )

  const handleViewConfirmateurDetails = async (user: User) => {
    try {
      const response = await fetch(`/api/admin/users/${user.id}`)
      const data = await response.json()
      setSelectedUser(data)
      setPermissions(data.confirmateurPermissions || {
        canConfirmOrders: false,
        canManageWithdrawals: false,
        canViewReports: false,
      })
      setIsPermissionDialogOpen(true)
    } catch (error) {
      console.error("Error fetching user details:", error)
      toast.error("فشل في جلب تفاصيل المستخدم")
    }
  }

  const handleUpdatePermissions = async () => {
    if (!selectedUser) return

    try {
      const response = await fetch(`/api/admin/users/${selectedUser.id}/permissions`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ permissions }),
      })

      if (!response.ok) throw new Error("Failed to update permissions")

      toast.success("تم تحديث الصلاحيات بنجاح")
      setIsPermissionDialogOpen(false)
      fetchUsers()
    } catch (error) {
      console.error("Error updating permissions:", error)
      toast.error("فشل في تحديث الصلاحيات")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">المستخدمين</h1>
        <div className="flex gap-2">
          <Button 
            onClick={handleExport}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            تصدير إكسل
          </Button>
          <Select value={selectedRole} onValueChange={setSelectedRole}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="تصفية حسب الدور" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع المستخدمين</SelectItem>
              <SelectItem value="ADMIN">المدراء</SelectItem>
              <SelectItem value="CONFIRMATEUR">المؤكدين</SelectItem>
              <SelectItem value="AFFILIATE">الشركاء</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الاسم</TableHead>
              <TableHead>البريد الإلكتروني</TableHead>
              <TableHead>الدور</TableHead>
              <TableHead>إجمالي الطلبات</TableHead>
              <TableHead>إجمالي المبلغ</TableHead>
              <TableHead>التاريخ</TableHead>
              <TableHead>الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Select
                    value={user.role}
                    onValueChange={(value: string) => handleRoleChange(user.id, value)}
                  >
                    <SelectTrigger className="w-[140px]">
                      <Badge
                        className={
                          user.role === "ADMIN"
                            ? "bg-green-100 text-green-800"
                            : user.role === "CONFIRMATEUR"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-green-100 text-green-800"
                        }
                      >
                        {user.role}
                      </Badge>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADMIN">المدير</SelectItem>
                      <SelectItem value="CONFIRMATEUR">المؤكد</SelectItem>
                      <SelectItem value="AFFILIATE">الشريك</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>{user.orders.length}</TableCell>
                <TableCell>{getTotalSpent(user.orders).toLocaleString()} da</TableCell>
                <TableCell>
                  {new Date(user.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      className="h-8 px-2 text-xs"
                      onClick={() => handleViewConfirmateurDetails(user)}
                      disabled={user.role !== "CONFIRMATEUR"}
                    >
                      إدارة الصلاحيات
                    </Button>
                    <Button className="h-8 px-2 text-xs">
                      عرض التفاصيل
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isPermissionDialogOpen} onOpenChange={setIsPermissionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>إدارة الصلاحيات</DialogTitle>
            <DialogDescription>
              إعداد الصلاحيات لـ {selectedUser?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="confirm-orders">يمكن تأكيد الطلبات</Label>
              <Switch
                id="confirm-orders"
                checked={permissions.canConfirmOrders}
                onCheckedChange={(checked: boolean) =>
                  setPermissions({ ...permissions, canConfirmOrders: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="manage-withdrawals">يمكن إدارة السحب</Label>
              <Switch
                id="manage-withdrawals"
                checked={permissions.canManageWithdrawals}
                onCheckedChange={(checked: boolean) =>
                  setPermissions({ ...permissions, canManageWithdrawals: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="view-reports">يمكن عرض التقارير</Label>
              <Switch
                id="view-reports"
                checked={permissions.canViewReports}
                onCheckedChange={(checked: boolean) =>
                  setPermissions({ ...permissions, canViewReports: checked })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              className="mr-2"
              onClick={() => setIsPermissionDialogOpen(false)}
            >
              إلغاء
            </Button>
            <Button onClick={handleUpdatePermissions}>حفظ التغييرات</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
} 