import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;
    
    const product = await prisma.product.findUnique({
      where: {
        id: id,
      },
      include: {
        category: true,
        subcategory: true,
        productImages: true,
      },
    })

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json(product)
  } catch (error) {
    console.error("Error fetching product:", error)
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;
    const formData = await request.json()
    
    // Handle product images separately
    let data = { ...formData }
    
    // Handle empty subcategoryId
    if (data.subcategoryId === "") {
      data.subcategoryId = null
    }
    
    // Extract and handle additional images
    const additionalImages = data.additionalImages || []
    delete data.additionalImages
    
    // Ensure commission is properly formatted as a fixed amount
    if (data.affiliateCommission !== undefined) {
      data.affiliateCommission = parseFloat(data.affiliateCommission) || 0
    }
    
    // First, delete any existing product images
    await prisma.productImage.deleteMany({
      where: { productId: id },
    })
    
    const updateData: any = {
      name: data.name,
      description: data.description,
      price: data.price,
      image: data.image || "",
      brand: data.brand,
      inStock: data.inStock,
      isNew: data.isNew,
      discount: data.discount,
      affiliateCommission: data.affiliateCommission || 0,
      productImages: {
        create: additionalImages
          .filter(Boolean)
          .map((url: string) => ({ url }))
      },
      category: {
        connect: {
          id: data.categoryId
        }
      }
    };

    if (data.subcategoryId) {
      updateData.subcategory = {
        connect: {
          id: data.subcategoryId
        }
      };
    } else {
      updateData.subcategory = {
        disconnect: true
      };
    }

    // Update the product with new data
    const product = await prisma.product.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(product)
  } catch (error) {
    console.error("Error updating product:", error)
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;
    
    // First delete all related product images
    await prisma.productImage.deleteMany({
      where: { productId: id },
    })

    // Then delete the product
    await prisma.product.delete({
      where: {
        id: id,
      },
    })

    return NextResponse.json({ message: "Product deleted successfully" })
  } catch (error) {
    console.error("Error deleting product:", error)
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 })
  }
} 