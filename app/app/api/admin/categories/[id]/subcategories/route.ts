import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// Get all subcategories for a category
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Use await to resolve params
    const { id } = await params;
    
    // Ensure we have a valid category ID
    if (!id) {
      return NextResponse.json({ error: "Category ID is required" }, { status: 400 })
    }

    const subcategories = await prisma.subcategory.findMany({
      where: { categoryId: id }
    })

    return NextResponse.json(subcategories)
  } catch (error) {
    console.error("Error fetching subcategories:", error)
    return NextResponse.json({ error: "Failed to fetch subcategories" }, { status: 500 })
  }
}

// Create a new subcategory
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;
    const { name } = await request.json()

    if (!name) {
      return NextResponse.json({ error: "Subcategory name is required" }, { status: 400 })
    }

    const subcategory = await prisma.subcategory.create({
      data: {
        name,
        categoryId: id
      }
    })

    return NextResponse.json(subcategory)
  } catch (error) {
    console.error("Error creating subcategory:", error)
    return NextResponse.json({ error: "Failed to create subcategory" }, { status: 500 })
  }
} 