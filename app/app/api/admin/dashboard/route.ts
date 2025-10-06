import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

interface Store {
  id: string
  name: string
  subdomain: string
  createdAt: Date
  orders: Array<{
    totalAmount: number
  }>
}

interface ProcessedStore {
  id: string
  name: string
  subdomain: string
  totalOrders: number
  totalRevenue: number
  createdAt: string
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')

    if (storeId) {
      // Store-specific dashboard statistics
      const [
        totalProducts,
        totalOrders,
        totalCustomers,
        recentOrders,
      ] = await Promise.all([
        prisma.product.count({
          where: { storeId }
        }),
        prisma.order.count({
          where: { storeId }
        }),
        prisma.user.count({
          where: { 
            storeId,
            role: 'CLIENT'
          }
        }),
        prisma.order.findMany({
          where: { storeId },
          take: 5,
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
            guestName: true,
            user: {
              select: {
                name: true,
                email: true
              }
            },
            totalAmount: true,
            status: true,
            createdAt: true
          }
        }),
      ])

      // Calculate total revenue for the store
      const totalRevenue = await prisma.order.aggregate({
        where: { storeId },
        _sum: {
          totalAmount: true,
        },
      })

      // Get top products by sales for the store
      const topProducts = await prisma.orderItem.groupBy({
        by: ['productId'],
        where: {
          order: {
            storeId
          }
        },
        _sum: {
          quantity: true,
          price: true
        },
        orderBy: {
          _sum: {
            quantity: 'desc'
          }
        },
        take: 5
      })

      // Get product details for top products
      const topProductsWithDetails = await Promise.all(
        topProducts.map(async (item: { productId: string; _sum: { quantity: number; price: number } }) => {
          const product = await prisma.product.findUnique({
            where: { id: item.productId },
            select: { id: true, name: true }
          })
          return {
            id: product?.id || '',
            name: product?.name || 'Unknown Product',
            sales: item._sum.quantity || 0,
            revenue: item._sum.price || 0
          }
        })
      )

      return NextResponse.json({
        totalProducts,
        totalOrders,
        totalCustomers,
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        recentOrders,
        topProducts: topProductsWithDetails
      })
    } else {
      // Platform-level dashboard statistics
      const [
        totalProducts,
        totalOrders,
        totalUsers,
        totalStores,
        activeStores,
        recentOrders,
        recentStores,
        topStores,
      ] = await Promise.all([
        prisma.product.count(),
        prisma.order.count(),
        prisma.user.count({
          where: { role: 'CLIENT' }
        }),
        prisma.store.count(),
        prisma.store.count({
          where: {
            isActive: true
          }
        }),
        prisma.order.findMany({
          take: 5,
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
            guestName: true,
            guestEmail: true,
            totalAmount: true,
            status: true,
            createdAt: true,
            user: {
              select: {
                name: true,
                email: true
              }
            },
            items: {
              select: {
                id: true
              }
            }
          }
        }),
        prisma.store.findMany({
          take: 5,
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
            name: true,
            subdomain: true,
            createdAt: true,
            users: {
              where: {
                role: 'ADMIN'
              },
              select: {
                email: true,
              },
              take: 1
            }
          },
        }),
        prisma.store.findMany({
          take: 10,
          select: {
            id: true,
            name: true,
            subdomain: true,
            createdAt: true,
            orders: {
              select: {
                totalAmount: true,
              },
            },
          },
        }),
      ])

      // Calculate total revenue across all stores
      const totalRevenue = await prisma.order.aggregate({
        _sum: {
          totalAmount: true
        }
      })

      // Process top stores data
      const processedTopStores = topStores.map((store: Store) => ({
        id: store.id,
        name: store.name,
        subdomain: store.subdomain,
        totalOrders: store.orders.length,
        totalRevenue: store.orders.reduce((sum: number, order: { totalAmount: number }) => sum + (order.totalAmount || 0), 0),
        createdAt: store.createdAt.toISOString(),
      })).sort((a: ProcessedStore, b: ProcessedStore) => b.totalRevenue - a.totalRevenue).slice(0, 5)

      // Process recent stores data
      const processedRecentStores = recentStores.map((store: any) => ({
        id: store.id,
        name: store.name,
        subdomain: store.subdomain,
        adminEmail: store.users[0]?.email || 'No admin',
        createdAt: store.createdAt.toISOString(),
      }))

      // Process recent orders
      const processedRecentOrders = recentOrders.map((order: any) => ({
        id: order.id,
        customerName: order.user?.name || order.guestName || 'Unknown',
        customerEmail: order.user?.email || order.guestEmail || 'Unknown',
        totalAmount: order.totalAmount,
        status: order.status,
        itemCount: order.items.length,
        createdAt: order.createdAt.toISOString(),
      }))

      return NextResponse.json({
        totalProducts,
        totalOrders,
        totalUsers,
        totalStores,
        activeStores,
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        recentOrders: processedRecentOrders,
        recentStores: processedRecentStores,
        topStores: processedTopStores,
      })
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard statistics' }, { status: 500 })
  }
} 