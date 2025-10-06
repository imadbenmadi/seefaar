import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    
    // Build where clause for category lookup
    const categoryWhere: any = { id }
    if (storeId) {
      categoryWhere.storeId = storeId
    }
    
    // Fetch category with subcategories and products count
    const category = await prisma.category.findUnique({
      where: categoryWhere,
      include: {
        subcategories: true,
        _count: {
          select: {
            products: true
          }
        }
      }
    })

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      )
    }

    // Add a virtual price range property based on products in this category
    // Only include products from the same store
    const priceStatsWhere: any = { categoryId: id }
    if (storeId) {
      priceStatsWhere.storeId = storeId
    }
    
    const priceStats = await prisma.product.aggregate({
      where: priceStatsWhere,
      _min: { price: true },
      _max: { price: true }
    })

    // Create a response with the category and additional properties
    const response = {
      ...category,
      priceRange: {
        min: priceStats._min.price || 0,
        max: priceStats._max.price || 100000
      }
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Error fetching category:", error)
    return NextResponse.json(
      { error: "Failed to fetch category" },
      { status: 500 }
    )
  }
} 