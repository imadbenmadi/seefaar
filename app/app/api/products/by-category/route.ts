import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')
    
    if (!categoryId) {
      return NextResponse.json(
        { error: "Category ID is required" },
        { status: 400 }
      )
    }
    
    const products = await prisma.product.findMany({
      where: {
        categoryId: categoryId
      },
      include: {
        category: true,
        subcategory: true,
        productImages: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 8 // Limit to 8 products per category
    })
    
    return NextResponse.json(products)
  } catch (error) {
    console.error("Error fetching products by category:", error)
    return NextResponse.json(
      { error: "Failed to fetch products by category" },
      { status: 500 }
    )
  }
} 