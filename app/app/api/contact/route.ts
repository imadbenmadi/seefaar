import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const settings = await prisma.settings.findFirst({
      where: {
        key: "contact_info",
      },
    })

    if (!settings) {
      // Return default contact information if not set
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
    console.error("Error fetching contact info:", error)
    // Return default contact information on error
    return NextResponse.json({
      address: "135 Rue Charles BOEKHAMA, El Harrach, Algiers",
      phone: "+213 770000000",
      email: "info@AB-phone.com",
      workingHours: "Mon-Sat: 9:00 AM - 8:00 PM",
      telegram: "",
      whatsapp: "",
    })
  }
} 