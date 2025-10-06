import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET handler - fetch a category by ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Use await to resolve params
    const { id } = await params;
    
    const category = await prisma.category.findUnique({
      where: { id: id },
      include: {
        subcategories: true,
        products: {
          include: {
            subcategory: true
          }
        },
        _count: {
          select: {
            products: true,
            subcategories: true
          }
        }
      }
    })

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 })
    }

    return NextResponse.json(category)
  } catch (error) {
    console.error("Error fetching category:", error)
    return NextResponse.json({ error: "Failed to fetch category" }, { status: 500 })
  }
}

// PUT handler - update a category
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;
    const data = await request.json()

    // Use a transaction to update category and handle subcategories
    const category = await prisma.$transaction(async (tx) => {
      // Update the category
      const updatedCategory = await tx.category.update({
        where: { id: id },
        data: {
          name: data.name,
          description: data.description,
          image: data.image
        }
      })

      // Handle subcategories if provided
      if (data.subcategories !== undefined) {
        // Delete existing subcategories
        await tx.subcategory.deleteMany({
          where: { categoryId: id }
        })

        // Create new subcategories if any
        if (data.subcategories && data.subcategories.length > 0) {
          await tx.subcategory.createMany({
            data: data.subcategories.map((name: string) => ({
              name,
              categoryId: id
            }))
          })
        }
      }

      // Return the updated category with subcategories
      return await tx.category.findUnique({
        where: { id: id },
        include: {
          subcategories: true
        }
      })
    })

    return NextResponse.json(category)
  } catch (error) {
    console.error("Error updating category:", error)
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 })
  }
}

// DELETE handler - delete a category
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;

    // First, check if there are products in this category
    const productsCount = await prisma.product.count({
      where: { categoryId: id }
    })

    if (productsCount > 0) {
      return NextResponse.json(
        { error: "Cannot delete category with existing products. Please move or delete the products first." },
        { status: 400 }
      )
    }

    // Delete all subcategories first
    await prisma.subcategory.deleteMany({
      where: { categoryId: id }
    })

    // Then delete the category
    await prisma.category.delete({
      where: { id: id }
    })

    return NextResponse.json({ message: "Category deleted successfully" })
  } catch (error) {
    console.error("Error deleting category:", error)
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 })
  }
} 