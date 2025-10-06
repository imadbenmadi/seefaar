import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import * as XLSX from "xlsx"

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: {
          select: {
            name: true,
          },
        },
        subcategory: {
          select: {
            name: true,
          },
        },
        productImages: {
          select: {
            url: true,
          },
        },
        orderItems: {
          select: {
            quantity: true,
            order: {
              select: {
                status: true,
                createdAt: true,
              },
            },
          },
        },
        productReviews: {
          select: {
            rating: true,
            comment: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Transform data for Excel export
    const exportData = products.map((product) => {
      const totalSold = product.orderItems
        .filter((item: any) => item.order.status === "DELIVERED")
        .reduce((sum: number, item: any) => sum + item.quantity, 0)
      
      const averageRating = product.productReviews.length > 0
        ? product.productReviews.reduce((sum: number, review: any) => sum + review.rating, 0) / product.productReviews.length
        : 0

      return {
        "Product ID": product.id,
        "Name": product.name,
        "Description": product.description,
        "Price": product.price,
        "Category": product.category?.name || "N/A",
        "Subcategory": product.subcategory?.name || "N/A",
        "Brand": product.brand || "N/A",
        "In Stock": product.inStock ? "Yes" : "No",
        "Is New": product.isNew ? "Yes" : "No",
        "Discount %": product.discount || 0,
        "Affiliate Commission": product.affiliateCommission || 0,
        "Total Images": product.productImages.length + (product.image ? 1 : 0),
        "Main Image": product.image || "N/A",
        "Additional Images": product.productImages.map((img: any) => img.url).join("; ") || "N/A",
        "Total Sold": totalSold,
        "Total Reviews": product.productReviews.length,
        "Average Rating": Math.round(averageRating * 10) / 10,
        "Rating": product.rating,
        "Created At": new Date(product.createdAt).toLocaleDateString(),
        "Updated At": new Date(product.updatedAt).toLocaleDateString(),
      }
    })

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(exportData)

    // Auto-size columns
    const colWidths = Object.keys(exportData[0] || {}).map((key) => ({
      wch: Math.max(key.length, 15),
    }))
    ws["!cols"] = colWidths

    XLSX.utils.book_append_sheet(wb, ws, "Products")

    // Generate buffer
    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" })

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="products_${new Date().toISOString().split('T')[0]}.xlsx"`,
      },
    })
  } catch (error) {
    console.error("Error exporting products:", error)
    return NextResponse.json(
      { error: "Failed to export products" },
      { status: 500 }
    )
  }
} 