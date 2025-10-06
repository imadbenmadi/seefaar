import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Use await with params to fix the warning
    const { id } = await params
    const productId = id
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')

    // Build where clause for product lookup
    const productWhere: any = { id: productId }
    if (storeId) {
      productWhere.storeId = storeId
    }

    // Fetch the product with all related data
    const product = await prisma.product.findUnique({
      where: productWhere,
      include: {
        category: true,
        subcategory: true,
        productImages: true
      }
    })

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      )
    }

    // Fetch related products from the same category and store
    const relatedProductsWhere: any = {
      categoryId: product.categoryId,
      id: {
        not: productId // Exclude the current product
      }
    }
    if (storeId) {
      relatedProductsWhere.storeId = storeId
    }

    const relatedProducts = await prisma.product.findMany({
      where: relatedProductsWhere,
      include: {
        category: true,
        productImages: true
      },
      take: 4 // Limit to 4 related products
    })

    return NextResponse.json({ 
      product,
      relatedProducts
    })
  } catch (error) {
    console.error("Error fetching product:", error)
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    )
  }
} 