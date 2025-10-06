import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { cookies } from "next/headers"

const prisma = new PrismaClient()

interface UserWithPermissions {
  id: string
  name: string
  email: string
  role: string
  createdAt: Date
  confirmateurPermissions: any
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Asynchronously access params as per Next.js 15 guidance
    const resolvedParams = await params;

    // Check if params and params.id are valid
    if (!resolvedParams || typeof resolvedParams.id !== 'string' || !resolvedParams.id.trim()) {
      console.error(
        "Invalid or missing user ID in route parameters. Received params:",
        resolvedParams ? JSON.stringify(resolvedParams) : String(resolvedParams)
      );
      return NextResponse.json(
        { message: "Invalid or missing user ID in route parameters." },
        { status: 400 }
      );
    }
    const id = resolvedParams.id; // Use resolvedParams.id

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
    const adminUser = await prisma.user.findUnique({
      where: { email: userData.email }
    })

    if (!adminUser || adminUser.role !== "ADMIN") {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 403 }
      )
    }

    const data = await request.json(); // Parse the request body to get permissions
    const { permissions } = data; // Destructure permissions from the parsed data
    console.log("Permissions object from request:", permissions);

    // Validate permissions object
    const validPermissions = {
      canConfirmOrders: Boolean(permissions.canConfirmOrders),
      canManageWithdrawals: Boolean(permissions.canManageWithdrawals),
      canViewReports: Boolean(permissions.canViewReports)
    };

    // Prepare permissions for DB
    const permissionsJson = JSON.stringify(validPermissions);
    console.log("Permissions JSON string to be saved:", permissionsJson);

    // Update user permissions using raw SQL
    await prisma.$executeRaw`
      UPDATE User
      SET confirmateur_permissions = ${permissionsJson}
      WHERE id = ${id}
    `
    console.log("DB update executed. User ID:", id);

    // Get updated user data using raw SQL
    const users = await prisma.$queryRaw<UserWithPermissions[]>`
      SELECT 
        id,
        name,
        email,
        role,
        createdAt,
        confirmateur_permissions as "confirmateurPermissions"
      FROM User
      WHERE id = ${id}
    `
    console.log("DB query for updated user executed. Found users:", users ? JSON.stringify(users) : "null/undefined");

    if (!users || users.length === 0) {
      console.error("User not found after update. User ID:", id);
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Parse the confirmateurPermissions field to ensure it's a proper JSON object
    const user = users[0];
    
    // Parse the permissions if it's a string
    if (typeof user.confirmateurPermissions === 'string') {
      try {
        user.confirmateurPermissions = JSON.parse(user.confirmateurPermissions);
      } catch (error) {
        console.error("Error parsing user permissions:", error);
        user.confirmateurPermissions = validPermissions;
      }
    }
    
    console.log("Updated user data to be returned:", user ? JSON.stringify(user) : "null/undefined");
    return NextResponse.json(user)
  } catch (error: any) { // Specify 'any' or a more specific error type
    console.error("Error caught in PUT /api/admin/users/[id]/permissions. Originating error details:", error);
    // Ensure the error response sends a meaningful message and status
    const errorMessage = error instanceof Error ? error.message : "Failed to update user permissions";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
} 