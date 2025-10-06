import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    if (!body) {
      return NextResponse.json(
        { message: "Request body is required" },
        { status: 400 }
      )
    }

    const { firstName, lastName, email, password, phone } = body

    if (!firstName || !lastName || !email || !password || !phone) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 400 }
      )
    }

    // Create new user
    const user = await prisma.user.create({
      data: {
        name: `${firstName} ${lastName}`,
        email,
        password, // In a production app, you should hash this password
        role: 'CLIENT'
      }
    })

    return NextResponse.json({
      message: "Registration successful",
      user: {
        email: user.email,
        firstName,
        lastName,
        isAdmin: false
      }
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
} 