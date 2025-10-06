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
  confirmateurPermissions: any
  orders: string | null
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    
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
    
    // Check if user is admin - if storeId is provided, check for that specific store
    let adminUsers;
    if (storeId) {
      adminUsers = await prisma.$queryRaw<UserWithOrders[]>`
        SELECT 
          id,
          name,
          email,
          role,
          createdAt
        FROM User
        WHERE email = ${userData.email}
        AND role = 'ADMIN'
        AND storeId = ${storeId}
      `
    } else {
      adminUsers = await prisma.$queryRaw<UserWithOrders[]>`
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
    }

    if (!adminUsers || adminUsers.length === 0) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      )
    }

    // Get users data using raw SQL - filter by store if provided
    let users;
    if (storeId) {
      users = await prisma.$queryRaw<UserWithOrders[]>`
        SELECT 
          u.id,
          u.name,
          u.email,
          u.role,
          u.createdAt,
          json_group_array(
            json_object(
              'id', o.id,
              'totalAmount', o.totalAmount
            )
          ) as orders
        FROM User u
        LEFT JOIN "Order" o ON o.userId = u.id AND o.storeId = ${storeId}
        WHERE u.storeId = ${storeId}
        GROUP BY u.id
        ORDER BY u.createdAt DESC
      `
    } else {
      users = await prisma.$queryRaw<UserWithOrders[]>`
        SELECT 
          u.id,
          u.name,
          u.email,
          u.role,
          u.createdAt,
          json_group_array(
            json_object(
              'id', o.id,
              'totalAmount', o.totalAmount
            )
          ) as orders
        FROM User u
        LEFT JOIN "Order" o ON o.userId = u.id
        GROUP BY u.id
        ORDER BY u.createdAt DESC
      `
    }

    return NextResponse.json(users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      orders: JSON.parse(user.orders === null ? '[]' : user.orders),
    })))
  } catch (error) {
    console.error("Error fetching users: Entered catch block.");

    if (error === null) {
      console.error("Error fetching users: The caught error object is null.");
    } else {
      console.error("Error fetching users: Error object type:", typeof error);
      
      if (error instanceof Error) {
        console.error("Error fetching users (original log) - Message:", error.message);
        console.error("Error fetching users (original log) - Name:", error.name);
        console.error("Error fetching users (original log) - Stack:", error.stack);
      } else {
        console.error("Error fetching users (original log) - Stringified:", String(error));
        try {
          console.error("Error fetching users (original log) - Keys:", Object.keys(error as object));
        } catch (e_keys) {
          console.error("Error fetching users (original log) - Could not get keys:", e_keys);
        }
        try {
          console.error("Error fetching users (original log) - JSON.stringify (partial):", JSON.stringify(error, Object.getOwnPropertyNames(error)));
        } catch (e_json) {
          console.error("Error fetching users (original log) - Could not JSON.stringify:", e_json);
        }
      }
    }
    console.error("Error fetching users: Proceeding to return 500 Internal Server Error response.");
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
} 