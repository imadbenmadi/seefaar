import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, storeId } = body

    console.log("Login attempt:", email, "Store context:", storeId)
    
    // Find user by email, optionally filtered by store context
    let user = await prisma.user.findFirst({
      where: { 
        email: email.trim(),
        ...(storeId && { storeId: storeId })
      },
      include: {
        store: true
      }
    })
    
    // Fallback: try case-insensitive search if no exact match
    if (!user) {
      const allUsers = await prisma.user.findMany({
        where: {
          email: email.toLowerCase(),
          ...(storeId && { storeId: storeId })
        },
        include: {
          store: true
        }
      })
      
      user = allUsers[0] // Take the first matching user if any
    }

    if (!user) {
      console.log("User not found:", email)
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      )
    }

    // Check if password matches using bcrypt
    const passwordMatches = await bcrypt.compare(password, user.password)
    if (!passwordMatches) {
      console.log("Password mismatch for user:", user.email)
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      )
    }

    console.log("Login successful for user:", user.email)

    // Set session cookie
    const response = NextResponse.json({ 
      message: "Login successful",
      user: {
        email: user.email,
        firstName: user.name.split(' ')[0],
        lastName: user.name.split(' ').slice(1).join(' '),
        isAdmin: user.role === 'ADMIN',
        isAffiliate: user.isAffiliate,
        userId: user.id,
        storeId: user.storeId,
        store: user.store ? {
          id: user.store.id,
          name: user.store.name,
          subdomain: user.store.subdomain,
          primaryColor: user.store.primaryColor,
          secondaryColor: user.store.secondaryColor,
          accentColor: user.store.accentColor
        } : null
      },
      redirectUrl: getRedirectUrl(user, storeId)
    })
    
    // Set user session
    const sessionData = {
      email: user.email,
      isAdmin: user.role === 'ADMIN',
      isAffiliate: user.isAffiliate,
      userId: user.id,
      role: user.role,
      storeId: user.storeId,
      confirmateurPermissions: user.confirmateurPermissions,
      store: user.store ? {
        id: user.store.id,
        name: user.store.name,
        subdomain: user.store.subdomain,
        primaryColor: user.store.primaryColor,
        secondaryColor: user.store.secondaryColor,
        accentColor: user.store.accentColor
      } : null
    }
    
    response.cookies.set("user_session", JSON.stringify(sessionData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    })
    
    // For backward compatibility with admin routes
    if (user.role === 'ADMIN') {
      response.cookies.set("admin_session", "true", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24, // 24 hours
        path: '/',
      })
      
    }

    return response
    
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// Helper function to determine redirect URL based on user role and store context
function getRedirectUrl(user: any, storeContext?: string) {
  if (user.role === 'ADMIN') {
    // If user has a store, redirect to store admin dashboard
    if (user.storeId && user.store) {
      return `/admin/dashboard`
    }
    // Otherwise redirect to platform admin dashboard
    return '/admin/dashboard'
  } else if (user.role === 'CONFIRMATEUR') {
    return '/confirmateur'
  } else {
    return '/'
  }
} 