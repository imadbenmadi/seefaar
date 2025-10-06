import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { cookies } from "next/headers"

const prisma = new PrismaClient()

interface UserWithOrders {
  id: string
  name: string
  email: string
  role: string
  createdAt: Date
  orders: string | null
  confirmateur_permissions: any
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Asynchronously access params as per Next.js 15 guidance
    const resolvedParams = await params;
    const id = resolvedParams.id;

    // Check admin authorization
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")

    if (!userSession) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(userSession.value)
    const adminUsers = await prisma.$queryRaw<UserWithOrders[]>`
      SELECT 
        id,
        name,
        email,
        role,
        createdAt
      FROM User
      WHERE email = ${userData.email}
      AND role = 'ADMIN'
    `

    if (!adminUsers || adminUsers.length === 0) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      )
    }

    // Get user data using raw SQL
    const users = await prisma.$queryRaw<UserWithOrders[]>`
      SELECT 
        u.id,
        u.name,
        u.email,
        u.role,
        u.createdAt,
        u.confirmateur_permissions,
        json_group_array(
          json_object(
            'id', o.id,
            'totalAmount', o.totalAmount,
            'items', (
              SELECT json_group_array(
                json_object(
                  'id', oi.id,
                  'product', (
                    SELECT json_object(
                      'name', p.name,
                      'price', p.price,
                      'image', p.image
                    )
                    FROM Product p
                    WHERE p.id = oi.productId
                  )
                )
              )
              FROM OrderItem oi
              WHERE oi.orderId = o.id
            )
          )
        ) as orders
      FROM User u
      LEFT JOIN "Order" o ON o.userId = u.id
      WHERE u.id = ${id}
      GROUP BY u.id
    `

    if (!users || users.length === 0) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    const user = users[0]
    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      confirmateurPermissions: user.confirmateur_permissions,
      orders: JSON.parse(user.orders === null ? '[]' : user.orders),
    })
  } catch (error) {
    console.error("Error fetching user:", error)
    return NextResponse.json(
      { error: "Failed to fetch user" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Asynchronously access params as per Next.js 15 guidance
    const resolvedParams = await params;
    const id = resolvedParams.id;

    // Check admin authorization
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")

    if (!userSession) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(userSession.value)
    const adminUsers = await prisma.$queryRaw<UserWithOrders[]>`
      SELECT 
        id,
        name,
        email,
        role,
        createdAt
      FROM User
      WHERE email = ${userData.email}
      AND role = 'ADMIN'
    `

    if (!adminUsers || adminUsers.length === 0) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      )
    }

    const data = await request.json()
    await prisma.$executeRaw`
      UPDATE User
      SET role = ${data.role}
      WHERE id = ${id}
    `

    // Get updated user data
    const users = await prisma.$queryRaw<UserWithOrders[]>`
      SELECT 
        id,
        name,
        email,
        role,
        createdAt
      FROM User
      WHERE id = ${id}
    `

    if (!users || users.length === 0) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(users[0])
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 