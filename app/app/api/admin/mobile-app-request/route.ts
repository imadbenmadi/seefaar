import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"
import { randomUUID } from "crypto"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const phone: string | undefined = body?.phone

    if (!phone || typeof phone !== "string" || phone.trim().length < 6) {
      return NextResponse.json({ message: "رقم الهاتف غير صالح" }, { status: 400 })
    }

    const cookieStore = cookies()
    const sessionCookie = cookieStore.get("user_session")
    if (!sessionCookie) {
      return NextResponse.json({ message: "غير مصرح" }, { status: 401 })
    }

    let user: any = null
    try {
      user = JSON.parse(sessionCookie.value)
    } catch {
      return NextResponse.json({ message: "جلسة غير صالحة" }, { status: 401 })
    }

    if (!user || user.role !== "ADMIN" || !user.storeId) {
      return NextResponse.json({ message: "ممنوع" }, { status: 403 })
    }

    // Ensure table exists (SQLite)
    await prisma.$executeRawUnsafe(
      "CREATE TABLE IF NOT EXISTS MobileAppRequest (\n        id TEXT PRIMARY KEY,\n        storeId TEXT NOT NULL,\n        storeSubdomain TEXT,\n        storeName TEXT,\n        phone TEXT NOT NULL,\n        status TEXT DEFAULT 'PENDING',\n        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP\n      )"
    )

    // Fetch store info for context
    const store = await prisma.store.findUnique({
      where: { id: user.storeId as string },
      select: { id: true, name: true, subdomain: true },
    })

    if (!store) {
      return NextResponse.json({ message: "المتجر غير موجود" }, { status: 404 })
    }

    const id = randomUUID()

    await prisma.$executeRawUnsafe(
      "INSERT INTO MobileAppRequest (id, storeId, storeSubdomain, storeName, phone, status) VALUES (?, ?, ?, ?, ?, 'PENDING')",
      id,
      store.id,
      store.subdomain,
      store.name,
      phone.trim()
    )

    return NextResponse.json({ message: "تم إرسال الطلب بنجاح" })
  } catch (error) {
    console.error("Error creating mobile app request:", error)
    return NextResponse.json({ message: "حدث خطأ داخلي" }, { status: 500 })
  }
}


