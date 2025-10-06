import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET - Fetch all shipping zones using raw SQL to handle new schema
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    
    // Use raw SQL to fetch shipping zones with the new fields, filtered by store if provided
    let shippingZones;
    if (storeId) {
      shippingZones = await prisma.$queryRaw`
        SELECT 
          id, 
          name, 
          storeId,
          isActive,
          bureauPrice,
          bureauActive,
          domicilePrice,
          domicileActive,
          createdAt,
          updatedAt
        FROM "ShippingZone" 
        WHERE storeId = ${storeId}
        ORDER BY name ASC
      `;
    } else {
      shippingZones = await prisma.$queryRaw`
        SELECT 
          id, 
          name, 
          storeId,
          isActive,
          bureauPrice,
          bureauActive,
          domicilePrice,
          domicileActive,
          createdAt,
          updatedAt
        FROM "ShippingZone" 
        ORDER BY name ASC
      `;
    }

    // Transform the data to ensure proper types
    const transformedZones = (shippingZones as any[]).map(zone => ({
      id: zone.id,
      name: zone.name,
      bureauPrice: zone.bureauPrice || 400,
      domicilePrice: zone.domicilePrice || 500,
      bureauActive: Boolean(zone.bureauActive),
      domicileActive: Boolean(zone.domicileActive),
      isActive: Boolean(zone.isActive),
      createdAt: zone.createdAt,
      updatedAt: zone.updatedAt
    }));

    console.log('Fetched shipping zones:', transformedZones.slice(0, 2)); // Debug log

    return NextResponse.json({
      success: true,
      shippingZones: transformedZones,
    })
  } catch (error) {
    console.error("Error fetching shipping zones:", error)
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST - Create a new shipping zone
export async function POST(request: NextRequest) {
  try {
    const { 
      name, 
      storeId,
      bureauPrice, 
      domicilePrice, 
      bureauActive, 
      domicileActive, 
      isActive 
    } = await request.json()

    // Validate required fields
    if (!name || !storeId || bureauPrice === undefined || domicilePrice === undefined) {
      return NextResponse.json(
        { success: false, message: "Missing required fields (name, storeId, bureauPrice, domicilePrice)" },
        { status: 400 }
      )
    }

    // Check for duplicate name within the same store using raw SQL
    const existingZone = await prisma.$queryRaw`
      SELECT id FROM "ShippingZone" WHERE name = ${name} AND storeId = ${storeId}
    `;

    if (Array.isArray(existingZone) && existingZone.length > 0) {
      return NextResponse.json(
        { success: false, message: "A shipping zone with this name already exists in this store" },
        { status: 400 }
      )
    }

    // Generate ID and create zone using raw SQL
    const id = 'sh_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    const currentTime = new Date().toISOString();

    await prisma.$executeRaw`
      INSERT INTO "ShippingZone" (
        id, name, storeId, isActive, createdAt, updatedAt,
        bureauPrice, bureauActive, domicilePrice, domicileActive
      ) VALUES (
        ${id}, ${name}, ${storeId}, ${isActive !== undefined ? isActive : true},
        ${currentTime}, ${currentTime},
        ${parseFloat(bureauPrice.toString())}, ${bureauActive !== undefined ? bureauActive : true},
        ${parseFloat(domicilePrice.toString())}, ${domicileActive !== undefined ? domicileActive : true}
      )
    `;

    // Fetch the created zone
    const newZone = await prisma.$queryRaw`
      SELECT * FROM "ShippingZone" WHERE id = ${id}
    `;

    return NextResponse.json({
      success: true,
      shippingZone: newZone,
    })
  } catch (error) {
    console.error("Error creating shipping zone:", error)
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT - Update a shipping zone
export async function PUT(request: NextRequest) {
  try {
    const { 
      id, 
      name, 
      bureauPrice, 
      domicilePrice, 
      bureauActive, 
      domicileActive, 
      isActive 
    } = await request.json()

    if (!id || !name || bureauPrice === undefined || domicilePrice === undefined) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      )
    }

    // Check if the zone exists
    const existingZone = await prisma.$queryRaw`
      SELECT id FROM "ShippingZone" WHERE id = ${id}
    `;

    if (!Array.isArray(existingZone) || existingZone.length === 0) {
      return NextResponse.json(
        { success: false, message: "Shipping zone not found" },
        { status: 404 }
      )
    }

    // Get the storeId of the existing zone to ensure we're checking within the same store
    const existingZoneWithStore = await prisma.$queryRaw`
      SELECT storeId FROM "ShippingZone" WHERE id = ${id}
    `;

    if (!Array.isArray(existingZoneWithStore) || existingZoneWithStore.length === 0) {
      return NextResponse.json(
        { success: false, message: "Shipping zone not found" },
        { status: 404 }
      )
    }

    const currentStoreId = (existingZoneWithStore[0] as any).storeId;

    // Check for duplicate name within the same store (excluding the current zone)
    const duplicateName = await prisma.$queryRaw`
      SELECT id FROM "ShippingZone" WHERE name = ${name} AND id != ${id} AND storeId = ${currentStoreId}
    `;

    if (Array.isArray(duplicateName) && duplicateName.length > 0) {
      return NextResponse.json(
        { success: false, message: "A shipping zone with this name already exists in this store" },
        { status: 400 }
      )
    }

    // Update the zone using raw SQL
    const currentTime = new Date().toISOString();
    
    await prisma.$executeRaw`
      UPDATE "ShippingZone" 
      SET 
        name = ${name},
        isActive = ${isActive},
        bureauPrice = ${parseFloat(bureauPrice.toString())},
        bureauActive = ${bureauActive},
        domicilePrice = ${parseFloat(domicilePrice.toString())},
        domicileActive = ${domicileActive},
        updatedAt = ${currentTime}
      WHERE id = ${id}
    `;

    // Fetch the updated zone
    const updatedZone = await prisma.$queryRaw`
      SELECT * FROM "ShippingZone" WHERE id = ${id}
    `;

    return NextResponse.json({
      success: true,
      shippingZone: updatedZone,
    })
  } catch (error) {
    console.error("Error updating shipping zone:", error)
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}

// PATCH - Update a shipping zone's active status
export async function PATCH(request: NextRequest) {
  try {
    const { id, isActive, bureauActive, domicileActive } = await request.json()

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Missing shipping zone ID" },
        { status: 400 }
      )
    }

    // Check if the zone exists
    const existingZone = await prisma.$queryRaw`
      SELECT id FROM "ShippingZone" WHERE id = ${id}
    `;

    if (!Array.isArray(existingZone) || existingZone.length === 0) {
      return NextResponse.json(
        { success: false, message: "Shipping zone not found" },
        { status: 404 }
      )
    }

    // Build update query dynamically
    const currentTime = new Date().toISOString();
    const updates = [`updatedAt = '${currentTime}'`];
    
    if (isActive !== undefined) {
      updates.push(`isActive = ${isActive ? 1 : 0}`);
    }
    if (bureauActive !== undefined) {
      updates.push(`bureauActive = ${bureauActive ? 1 : 0}`);
    }
    if (domicileActive !== undefined) {
      updates.push(`domicileActive = ${domicileActive ? 1 : 0}`);
    }

    // Execute the update
    await prisma.$executeRawUnsafe(`
      UPDATE "ShippingZone" 
      SET ${updates.join(', ')}
      WHERE id = '${id}'
    `);

    // Fetch the updated zone
    const updatedZone = await prisma.$queryRaw`
      SELECT * FROM "ShippingZone" WHERE id = ${id}
    `;

    return NextResponse.json({
      success: true,
      shippingZone: updatedZone,
    })
  } catch (error) {
    console.error("Error updating shipping zone status:", error)
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE - Delete a shipping zone
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Missing shipping zone ID" },
        { status: 400 }
      )
    }

    // Check if the zone exists
    const existingZone = await prisma.$queryRaw`
      SELECT id FROM "ShippingZone" WHERE id = ${id}
    `;

    if (!Array.isArray(existingZone) || existingZone.length === 0) {
      return NextResponse.json(
        { success: false, message: "Shipping zone not found" },
        { status: 404 }
      )
    }

    // Check if there are any orders using this shipping zone
    const ordersUsingZone = await prisma.$queryRaw`
      SELECT COUNT(*) as count FROM "Order" WHERE shippingZoneId = ${id}
    `;

    const orderCount = (ordersUsingZone as any[])[0]?.count || 0;

    if (orderCount > 0) {
      return NextResponse.json(
        { 
          success: false, 
          message: "Cannot delete this shipping zone as it is being used by orders" 
        },
        { status: 400 }
      )
    }

    // Delete the zone
    await prisma.$executeRaw`
      DELETE FROM "ShippingZone" WHERE id = ${id}
    `;

    return NextResponse.json({
      success: true,
      message: "Shipping zone deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting shipping zone:", error)
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
} 