import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { createUrl } from "@/lib/api-utils"

async function getUsers() {
  const res = await fetch(createUrl("/api/super-admin/users"), { cache: "no-store" })
  return res.json()
}

export default async function UsersPage() {
  const users = await getUsers()
  return (
    <div dir="rtl">
      <h1 className="text-2xl font-bold mb-6">المستخدمون</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>المعرف</TableHead>
            <TableHead>الاسم</TableHead>
            <TableHead>البريد الإلكتروني</TableHead>
            <TableHead>الدور</TableHead>
            <TableHead>المتجر</TableHead>
            <TableHead>الطلبات</TableHead>
            <TableHead>تاريخ الانضمام</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u: any) => (
            <TableRow key={u.id}>
              <TableCell>{u.id.slice(0, 8)}</TableCell>
              <TableCell>{u.name}</TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell>{u.role}</TableCell>
              <TableCell>{u.store ? u.store.name : "-"}</TableCell>
              <TableCell>{u.ordersCount}</TableCell>
              <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
} 