import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json()

    if (
      username === process.env.SUPER_ADMIN_USER &&
      password === process.env.SUPER_ADMIN_PASS
    ) {
      const response = NextResponse.json({ message: "Login successful" })
      response.cookies.set("super_admin_session", "true", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24, // 24 hours
        path: "/",
      })
      return response
    }

    return NextResponse.json(
      { message: "Invalid credentials" },
      { status: 401 }
    )
  } catch (error) {
    console.error("Super admin login error:", error)
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    )
  }
} 