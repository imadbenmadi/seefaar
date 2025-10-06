import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET() {
  try {
    // Fetch newest products by creation date
    const products = await prisma.product.findMany({
      where: {
        isNew: true // Only products marked as new
      },
      include: {
        category: true,
        subcategory: true,
        productImages: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 4 // Limit to 4 new arrival products
    })
    
    // If no products are marked as new, fall back to most recently created products
    if (products.length === 0) {
      const fallbackProducts = await prisma.product.findMany({
        include: {
          category: true,
          subcategory: true,
          productImages: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 4
      })
      
      return NextResponse.json(fallbackProducts)
    }
    
    return NextResponse.json(products)
  } catch (error) {
    console.error("Error fetching new arrivals:", error)
    return NextResponse.json(
      { error: "Failed to fetch new arrivals" },
      { status: 500 }
    )
  }
} 