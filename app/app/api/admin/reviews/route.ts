import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// GET /api/admin/reviews - Get all reviews for admin management
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const status = searchParams.get("status") // 'pending', 'approved', 'all'
    
    const skip = (page - 1) * limit

    // Build where clause based on status filter
    let whereClause: any = {}
    if (status === "pending") {
      whereClause.isApproved = false
    } else if (status === "approved") {
      whereClause.isApproved = true
    }
    // If status is 'all' or not provided, don't filter by approval status

    const [reviews, totalCount] = await Promise.all([
      prisma.review.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          product: {
            select: {
              name: true,
              image: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      prisma.review.count({
        where: whereClause,
      }),
    ])

    return NextResponse.json({
      reviews,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
    })
  } catch (error) {
    console.error("Error fetching reviews:", error)
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    )
  }
}

// PATCH /api/admin/reviews - Update review status (approve/reject)
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { reviewId, action } = body // action: 'approve' or 'reject'

    if (!reviewId || !action) {
      return NextResponse.json(
        { error: "Review ID and action are required" },
        { status: 400 }
      )
    }

    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid action. Must be 'approve' or 'reject'" },
        { status: 400 }
      )
    }

    const review = await prisma.review.update({
      where: { id: reviewId },
      data: {
        isApproved: action === "approve",
      },
      include: {
        product: true,
      },
    })

    // If approving a review, update product rating and review count
    if (action === "approve") {
      const allApprovedReviews = await prisma.review.findMany({
        where: {
          productId: review.productId,
          isApproved: true,
        },
      })

      const totalReviews = allApprovedReviews.length
      const averageRating = totalReviews > 0 
        ? allApprovedReviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
        : 0

      await prisma.product.update({
        where: { id: review.productId },
        data: {
          rating: Math.round(averageRating * 10) / 10,
          reviews: totalReviews,
        },
      })
    }

    return NextResponse.json(review)
  } catch (error) {
    console.error("Error updating review:", error)
    return NextResponse.json(
      { error: "Failed to update review" },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/reviews
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const reviewId = searchParams.get("reviewId")

    if (!reviewId) {
      return NextResponse.json(
        { error: "Review ID is required" },
        { status: 400 }
      )
    }

    const review = await prisma.review.findUnique({
      where: { id: reviewId },
    })

    if (!review) {
      return NextResponse.json(
        { error: "Review not found" },
        { status: 404 }
      )
    }

    await prisma.review.delete({
      where: { id: reviewId },
    })

    // Update product rating and review count after deletion
    const allApprovedReviews = await prisma.review.findMany({
      where: {
        productId: review.productId,
        isApproved: true,
      },
    })

    const totalReviews = allApprovedReviews.length
    const averageRating = totalReviews > 0 
      ? allApprovedReviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
      : 0

    await prisma.product.update({
      where: { id: review.productId },
      data: {
        rating: Math.round(averageRating * 10) / 10,
        reviews: totalReviews,
      },
    })

    return NextResponse.json({ message: "Review deleted successfully" })
  } catch (error) {
    console.error("Error deleting review:", error)
    return NextResponse.json(
      { error: "Failed to delete review" },
      { status: 500 }
    )
  }
} 