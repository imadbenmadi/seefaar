import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { createUrl } from "@/lib/api-utils"

async function getStores() {
  const res = await fetch(createUrl("/api/super-admin/stores"), { cache: "no-store" })
  return res.json()
}

export default async function StoresPage() {
  const stores = await getStores()
  return (
    <div dir="rtl">
      <h1 className="text-2xl font-bold mb-6">المتاجر</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>المعرف</TableHead>
            <TableHead>الاسم</TableHead>
            <TableHead>النطاق الفرعي</TableHead>
            <TableHead>تاريخ الإنشاء</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {stores.map((store: any) => (
            <TableRow key={store.id}>
              <TableCell>{store.id.slice(0, 8)}</TableCell>
              <TableCell>{store.name}</TableCell>
              <TableCell>{store.subdomain}</TableCell>
              <TableCell>{new Date(store.createdAt).toLocaleDateString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
} 