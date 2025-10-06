"use client"

import MobileAppRequestForm from "@/components/admin/MobileAppRequestForm"
import { useParams } from "next/navigation"

export default function StoreMobileAppPage() {
  const params = useParams()
  const subdomain = params.subdomain as string
  return (
    <div className="max-w-3xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">اطلب تطبيق متجرك الجوال ({subdomain})</h1>
      <MobileAppRequestForm />
    </div>
  )
}


