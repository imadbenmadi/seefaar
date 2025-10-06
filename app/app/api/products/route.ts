import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')
    const ids = searchParams.get('ids')
    const storeId = searchParams.get('storeId')
    
    let whereClause: any = {}
    
    // Always filter by storeId when provided
    if (storeId) {
      whereClause.storeId = storeId
    }
    
    if (categoryId) {
      whereClause.categoryId = categoryId
    }
    
    if (ids) {
      const productIds = ids.split(',')
      whereClause.id = { in: productIds }
    }
    
    const products = await prisma.product.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        image: true,
        brand: true,
        categoryId: true,
        subcategoryId: true,
        inStock: true,
        isNew: true,
        discount: true,
        rating: true,
        reviews: true,
        affiliateCommission: true,
        category: {
          select: {
            id: true,
            name: true
          }
        },
        subcategory: {
          select: {
            id: true,
            name: true
          }
        },
        productImages: {
          select: {
            id: true,
            url: true
          }
        }
      }
    })
    
    return NextResponse.json({ products })
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    )
  }
} 