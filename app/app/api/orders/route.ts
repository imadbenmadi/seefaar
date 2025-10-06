import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { cookies } from "next/headers"

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { 
      items, 
      shippingAddress, 
      wilaya,
      shippingZoneId,
      shippingCost,
      shippingType,
      totalAmount: clientTotalAmount, // Rename to clarify it's from client
      guestName, 
      guestEmail, 
      guestPhone 
    } = body

    console.log("Order POST: Processing new order with items:", items.length)

    // First, get storeId from products to determine store context
    let storeId: string | null = null;
    
    // Get storeId from the first product
    if (items.length > 0) {
      const firstProduct = await prisma.product.findUnique({
        where: { id: items[0].productId },
        select: { storeId: true }
      });
      
      if (firstProduct) {
        storeId = firstProduct.storeId;
      }
    }

    // Get user session if exists
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")
    let userId: string | undefined

    if (userSession) {
      try {
        const userData = JSON.parse(userSession.value)
        
        // If we have storeId, use compound unique constraint, otherwise try to find user by email only
        if (storeId) {
          const user = await prisma.user.findUnique({
            where: { 
              email_storeId: {
                email: userData.email,
                storeId: storeId
              }
            },
            select: { id: true }
          })
          if (user) {
            userId = user.id
            console.log(`Order by user: ${userId} in store: ${storeId}`)
          }
        } else {
          // Fallback: try to find user by email alone (this might not work due to compound unique constraint)
          const users = await prisma.user.findMany({
            where: { email: userData.email },
            select: { id: true }
          })
          if (users.length > 0) {
            userId = users[0].id
            console.log(`Order by user: ${userId} (fallback lookup)`)
          }
        }
      } catch (e) {
        console.error("Error parsing user session or fetching user:", e)
      }
    } else {
      console.log("Guest order - no user session")
    }

    // Calculate total amount for products
    let subtotalAmount = 0;

    // Validate shipping zone exists and is active
    let actualShippingCost = 0;
    
    if (shippingZoneId) {
      const shippingZone = await prisma.shippingZone.findUnique({
        where: { id: shippingZoneId }
      });
      
      if (!shippingZone) {
        return NextResponse.json(
          { error: "Selected shipping zone not found" },
          { status: 400 }
        );
      }
      
      if (!shippingZone.isActive) {
        return NextResponse.json(
          { error: "Selected shipping zone is not active" },
          { status: 400 }
        );
      }
      
      // Validate that shipping zone belongs to the same store as products
      if (storeId && shippingZone.storeId !== storeId) {
        return NextResponse.json(
          { error: "Shipping zone does not belong to the same store as the products" },
          { status: 400 }
        );
      }
      
      // Update storeId from shipping zone if we didn't get it from products
      if (!storeId) {
        storeId = shippingZone.storeId;
      }
      
      // Validate shipping type and get the appropriate cost
      if (shippingType === 'bureau') {
        if (!shippingZone.bureauActive) {
          return NextResponse.json(
            { error: "Bureau delivery is not available for this zone" },
            { status: 400 }
          );
        }
        actualShippingCost = shippingZone.bureauPrice;
      } else if (shippingType === 'domicile') {
        if (!shippingZone.domicileActive) {
          return NextResponse.json(
            { error: "Domicile delivery is not available for this zone" },
            { status: 400 }
          );
        }
        actualShippingCost = shippingZone.domicilePrice;
      } else {
        return NextResponse.json(
          { error: "Invalid shipping type. Must be 'bureau' or 'domicile'" },
          { status: 400 }
        );
      }
      
      console.log(`Validated shipping zone: ${shippingZone.name}, type: ${shippingType}, cost: ${actualShippingCost}`);
    }

    // Fetch product info for each item and calculate total amount
    const orderItemsPromises = items.map(async (item: any) => {
      try {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          throw new Error(`Product with ID ${item.productId} not found.`);
        }

        // If we don't have storeId from shipping zone, get it from the first product
        if (!storeId) {
          storeId = product.storeId;
        }

        // Validate that all products belong to the same store
        if (storeId && product.storeId !== storeId) {
          throw new Error(`All products must belong to the same store. Product ${product.id} belongs to store ${product.storeId}, but expected ${storeId}.`);
        }

        // Use fetched product price, not client-provided price
        const actualPrice = product.price;
        const itemTotal = actualPrice * item.quantity;
        subtotalAmount += itemTotal;

        console.log(`Product ${product.id}: price=${actualPrice}, quantity=${item.quantity}, total=${itemTotal}`)
        
        return {
          productId: item.productId,
          quantity: item.quantity,
          price: actualPrice,
        };
      } catch (mapError) {
        console.error(`Error processing item ${item.productId}:`, mapError);
        throw mapError; 
      }
    });

    // Wait for all item processing promises
    const orderItems = await Promise.all(orderItemsPromises);
    
    // Calculate the final total amount (subtotal + shipping)
    const finalTotalAmount = subtotalAmount + actualShippingCost;
    
    console.log(`Subtotal: ${subtotalAmount}, Shipping: ${actualShippingCost}, Total: ${finalTotalAmount}`)

    // Validate that we have a storeId
    if (!storeId) {
      return NextResponse.json(
        { error: "Unable to determine store for this order" },
        { status: 400 }
      );
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        userId,
        storeId,
        status: "PENDING",
        totalAmount: finalTotalAmount,
        shippingAddress,
        wilaya: wilaya || null,
        shippingCost: actualShippingCost,
        shippingType: shippingType || null,
        shippingZoneId, 
        guestName,
        guestEmail,
        guestPhone,
        items: {
          create: orderItems,
        },
      },
    })
    
    console.log(`Order created: ${order.id}`)

    return NextResponse.json(order)
  } catch (error) {
    console.error("Error creating order:");
    if (error instanceof Error) {
      console.error("Error Message:", error.message);
      console.error("Error Stack:", error.stack);
    } else {
      console.error("Caught non-Error object:", error);
    }
    
    return NextResponse.json(
      { error: "Failed to create order. Please check server logs for details." },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies()
    const userSession = cookieStore.get("user_session")
    
    if (!userSession) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      )
    }

    const userData = JSON.parse(userSession.value)
    
    // Find user by email - since users can exist in multiple stores, we need to find all instances
    const users = await prisma.user.findMany({
      where: { email: userData.email }
    })

    if (users.length === 0) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Get orders for all user instances (across all stores)
    const userIds = users.map(user => user.id)
    const orders = await prisma.order.findMany({
      where: {
        userId: { in: userIds },
      },
      include: {
        confirmedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        items: {
          select: {
            id: true,
            quantity: true,
            price: true,
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                image: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    )
  }
} 