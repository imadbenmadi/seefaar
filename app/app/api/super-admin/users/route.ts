import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        store: {
          select: {
            id: true,
            name: true,
            subdomain: true,
          },
        },
        orders: {
          select: {
            id: true,
            totalAmount: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    const formatted = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      store: u.store,
      ordersCount: u.orders.length,
    }))

    return NextResponse.json(formatted)
  } catch (error) {
    console.error("Error fetching users (super admin):", error)
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
} 