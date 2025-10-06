import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    
    const whereClause = storeId ? { storeId } : {}
    
    const categories = await prisma.category.findMany({
      where: whereClause,
      include: {
        subcategories: true,
        store: true
      },
      orderBy: {
        name: 'asc'
      }
    })
    return NextResponse.json(categories)
  } catch (error) {
    console.error("Error fetching categories:", error)
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    
    // storeId is required for creating categories
    if (!data.storeId) {
      return NextResponse.json(
        { error: "storeId is required" },
        { status: 400 }
      )
    }
    
    const category = await prisma.category.create({
      data: {
        name: data.name,
        description: data.description,
        image: data.image,
        store: {
          connect: {
            id: data.storeId
          }
        },
        subcategories: data.subcategories ? {
          create: data.subcategories.map((name: string) => ({
            name
          }))
        } : undefined
      },
      include: {
        subcategories: true,
        store: true
      }
    })
    return NextResponse.json(category)
  } catch (error) {
    console.error("Error creating category:", error)
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    )
  }
} 