import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

function generateId() {
  return 'sh_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

export async function POST(request: NextRequest) {
  try {
    const { 
      wilayas, 
      bureauPrice = 400, 
      domicilePrice = 500,
      bureauActive = true,
      domicileActive = true 
    } = await request.json()

    if (!wilayas || !Array.isArray(wilayas) || wilayas.length === 0) {
      return NextResponse.json(
        { success: false, message: "Missing or invalid wilayas list" },
        { status: 400 }
      )
    }

    const results = []
    const currentTime = new Date().toISOString()

    // Process each wilaya
    for (const wilayaName of wilayas) {
      // Check if this wilaya already exists using raw SQL
      const existingWilaya = await prisma.$queryRaw`
        SELECT id FROM "ShippingZone" WHERE name = ${wilayaName}
      `;

      if (Array.isArray(existingWilaya) && existingWilaya.length > 0) {
        // Update the existing wilaya using raw SQL
        const existingId = (existingWilaya[0] as any).id;
        
        await prisma.$executeRaw`
          UPDATE "ShippingZone" 
          SET 
            price = ${parseFloat(domicilePrice.toString())},
            bureauPrice = ${parseFloat(bureauPrice.toString())},
            domicilePrice = ${parseFloat(domicilePrice.toString())},
            bureauActive = ${bureauActive ? 1 : 0},
            domicileActive = ${domicileActive ? 1 : 0},
            isActive = ${true ? 1 : 0},
            updatedAt = ${currentTime}
          WHERE id = ${existingId}
        `;
        
        results.push({ name: wilayaName, action: "updated", id: existingId })
      } else {
        // Create a new wilaya using raw SQL
        const newId = generateId();
        
        await prisma.$executeRaw`
          INSERT INTO "ShippingZone" (
            id, name, price, isActive, createdAt, updatedAt,
            bureauPrice, bureauActive, domicilePrice, domicileActive
          ) VALUES (
            ${newId}, 
            ${wilayaName}, 
            ${parseFloat(domicilePrice.toString())}, 
            ${true ? 1 : 0}, 
            ${currentTime}, 
            ${currentTime},
            ${parseFloat(bureauPrice.toString())}, 
            ${bureauActive ? 1 : 0}, 
            ${parseFloat(domicilePrice.toString())}, 
            ${domicileActive ? 1 : 0}
          )
        `;
        
        results.push({ name: wilayaName, action: "created", id: newId })
      }
    }

    console.log(`Initialized ${results.length} wilayas with bureau (${bureauPrice} DA) and domicile (${domicilePrice} DA) pricing`)

    return NextResponse.json({
      success: true,
      message: `Processed ${results.length} wilayas successfully`,
      results,
    })
  } catch (error) {
    console.error("Error initializing wilayas:", error)
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
} 