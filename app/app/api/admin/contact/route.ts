import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { cookies } from "next/headers"

export async function GET(req: Request) {
  try {
    const cookieStore = cookies()
    const userSession = cookieStore.get("user_session")
    
    if (!userSession) {
      return new NextResponse("Unauthorized - Please log in", { status: 401 })
    }

    const userData = JSON.parse(userSession.value)
    if (!userData.isAdmin) {
      return new NextResponse("Unauthorized - Admin access required", { status: 403 })
    }

    const settings = await prisma.settings.findFirst({
      where: {
        key: "contact_info",
      },
    })

    if (!settings) {
      return NextResponse.json({
        address: "135 Rue Charles BOEKHAMA, El Harrach, Algiers",
        phone: "+213 770000000",
        email: "info@AB-phone.com",
        workingHours: "Mon-Sat: 9:00 AM - 8:00 PM",
        telegram: "",
        whatsapp: "",
      })
    }

    const contactInfo = JSON.parse(settings.value)

    return NextResponse.json(contactInfo)
  } catch (error) {
    console.error("Error fetching contact settings:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = cookies()
    const userSession = cookieStore.get("user_session")

    if (!userSession) {
      return new NextResponse("Unauthorized - Please log in", { status: 401 })
    }

    const userData = JSON.parse(userSession.value)
    if (!userData.isAdmin) {
      return new NextResponse("Unauthorized - Admin access required", { status: 403 })
    }

    const body = await req.json()
    const { address, phone, email, workingHours, telegram, whatsapp } = body

    if (!address || !phone || !email || !workingHours) {
      return new NextResponse("Missing required fields", { status: 400 })
    }

    const contactInfo = {
      address,
      phone,
      email,
      workingHours,
      telegram: telegram || "",
      whatsapp: whatsapp || "",
    }

    const settings = await prisma.settings.upsert({
      where: {
        key: "contact_info",
      },
      update: {
        value: JSON.stringify(contactInfo),
      },
      create: {
        key: "contact_info",
        value: JSON.stringify(contactInfo),
      },
    })

    return NextResponse.json(settings)
  } catch (error) {
    console.error("Error saving contact settings:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
} 