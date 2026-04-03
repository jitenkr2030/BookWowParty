import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// GET vendor services
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const services = await db.service.findMany({
      where: { 
        vendorId: session.user.id,
        isActive: true 
      },
      include: {
        reviews: {
          select: {
            rating: true
          }
        },
        addons: {
          where: {
            isActive: true
          }
        },
        _count: {
          select: {
            reviews: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    // Calculate average rating for each service
    const servicesWithRating = services.map(service => {
      const totalRating = service.reviews.reduce((sum, review) => sum + review.rating, 0)
      const averageRating = service.reviews.length > 0 ? totalRating / service.reviews.length : 0
      
      return {
        ...service,
        averageRating: parseFloat(averageRating.toFixed(1)),
        reviewCount: service._count.reviews
      }
    })

    return NextResponse.json({ services: servicesWithRating })
  } catch (error) {
    console.error("Services fetch error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST new service
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { 
      name, 
      description, 
      category, 
      pricePerHour, 
      pricePerEvent, 
      minGuests, 
      maxGuests, 
      duration, 
      featured,
      addons 
    } = await request.json()

    if (!name || !description || !category) {
      return NextResponse.json(
        { error: "Name, description, and category are required" },
        { status: 400 }
      )
    }

    if (!pricePerHour && !pricePerEvent) {
      return NextResponse.json(
        { error: "Either price per hour or price per event is required" },
        { status: 400 }
      )
    }

    // Create service
    const service = await db.service.create({
      data: {
        vendorId: session.user.id,
        name,
        description,
        category: category.toUpperCase(),
        pricePerHour: pricePerHour ? parseFloat(pricePerHour) : undefined,
        pricePerEvent: pricePerEvent ? parseFloat(pricePerEvent) : undefined,
        minGuests: minGuests ? parseInt(minGuests) : undefined,
        maxGuests: maxGuests ? parseInt(maxGuests) : undefined,
        duration: duration ? parseInt(duration) : undefined,
        featured: featured || false,
      }
    })

    // Create add-ons if provided
    if (addons && addons.length > 0) {
      await db.serviceAddon.createMany({
        data: addons.map((addon: { name: string; price: number }) => ({
          serviceId: service.id,
          name: addon.name,
          price: parseFloat(addon.price.toString())
        }))
      })
    }

    return NextResponse.json({
      message: "Service created successfully",
      service
    })
  } catch (error) {
    console.error("Service creation error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}