import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { cookies } from "next/headers"

function isSuperAdminAuthenticated(): boolean {
  const cookieStore = cookies()
  const sa = cookieStore.get("super_admin_session")?.value
  if (sa) return true
  const userSession = cookieStore.get("user_session")?.value
  if (!userSession) return false
  try {
    const user = JSON.parse(userSession)
    return user?.role === "SUPER_ADMIN"
  } catch {
    return false
  }
}

export async function GET() {
  try {
    if (!isSuperAdminAuthenticated()) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    await prisma.$executeRawUnsafe(
      "CREATE TABLE IF NOT EXISTS MobileAppRequest (\n        id TEXT PRIMARY KEY,\n        storeId TEXT NOT NULL,\n        storeSubdomain TEXT,\n        storeName TEXT,\n        phone TEXT NOT NULL,\n        status TEXT DEFAULT 'PENDING',\n        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP\n      )"
    )

    const rows = await prisma.$queryRawUnsafe<any[]>(
      "SELECT id, storeId, storeSubdomain, storeName, phone, status, createdAt FROM MobileAppRequest ORDER BY datetime(createdAt) DESC"
    )

    return NextResponse.json(rows)
  } catch (error) {
    console.error("Error fetching mobile app requests:", error)
    return NextResponse.json({ message: "Internal error" }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    if (!isSuperAdminAuthenticated()) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { id, status } = await request.json()
    if (!id || !status || !["PENDING", "CALLED", "DONE", "REJECTED"].includes(status)) {
      return NextResponse.json({ message: "Invalid input" }, { status: 400 })
    }

    await prisma.$executeRawUnsafe(
      "UPDATE MobileAppRequest SET status = ? WHERE id = ?",
      status,
      id
    )

    return NextResponse.json({ message: "Updated" })
  } catch (error) {
    console.error("Error updating mobile app request:", error)
    return NextResponse.json({ message: "Internal error" }, { status: 500 })
  }
}


