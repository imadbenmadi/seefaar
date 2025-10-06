import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")

    if (!userSession) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      )
    }

    try {
      const userData = JSON.parse(userSession.value)
      const { website, socialMedia, experience, reason } = await request.json()

      // Get user from database
      const user = await prisma.user.findUnique({
        where: { email: userData.email }
      })

      if (!user) {
        return NextResponse.json(
          { message: "User not found" },
          { status: 404 }
        )
      }

      // For now, automatically approve all applications
      // In a real application, you might want to add an admin approval process
      const updatedUser = await prisma.user.update({
        where: { email: userData.email },
        data: { isAffiliate: true }
      })

      // Update the session cookie with the new affiliate status
      const response = NextResponse.json({
        message: "Affiliate application approved",
        user: {
          email: updatedUser.email,
          firstName: updatedUser.name.split(' ')[0],
          lastName: updatedUser.name.split(' ').slice(1).join(' '),
          isAdmin: updatedUser.role === 'ADMIN',
          isAffiliate: updatedUser.isAffiliate
        }
      })

      response.cookies.set("user_session", JSON.stringify({
        email: updatedUser.email,
        isAdmin: updatedUser.role === 'ADMIN',
        isAffiliate: updatedUser.isAffiliate
      }), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24, // 24 hours
      })

      return response
    } catch (e) {
      console.error("Error processing affiliate application:", e)
      return NextResponse.json(
        { message: "Invalid session" },
        { status: 401 }
      )
    }
  } catch (error) {
    console.error("Error processing affiliate application:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
} 