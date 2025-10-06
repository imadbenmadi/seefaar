import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    
    // Build where clause to filter by store if provided
    const whereClause: any = {}
    if (storeId) {
      whereClause.storeId = storeId
    }
    
    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
        subcategory: true,
        productImages: true,
        store: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    })
    return NextResponse.json(products)
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    
    // Handle empty subcategoryId
    const subcategoryId = data.subcategoryId && data.subcategoryId.trim() !== "" 
      ? data.subcategoryId 
      : null
    
    // Handle empty additionalImages
    const additionalImages = data.additionalImages || []
    
    const productData: any = {
      name: data.name,
      description: data.description,
      price: data.price,
      image: data.image || "",
      productImages: {
        create: additionalImages.filter(Boolean).map((url: string) => ({
          url
        }))
      },
      brand: data.brand,
      inStock: data.inStock,
      isNew: data.isNew,
      discount: data.discount,
      affiliateCommission: data.affiliateCommission || 0, // Fixed amount, not percentage
      store: {
        connect: {
          id: data.storeId
        }
      },
      category: {
        connect: {
          id: data.categoryId
        }
      }
    };

    if (subcategoryId) {
      productData.subcategory = {
        connect: {
          id: subcategoryId
        }
      };
    }
    
    const product = await prisma.product.create({
      data: productData,
    })
    
    return NextResponse.json(product)
  } catch (error) {
    console.error("Error creating product:", error)
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    )
  }
} 