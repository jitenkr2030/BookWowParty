import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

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
      serviceId,
      eventDate,
      eventTime,
      duration,
      guestCount,
      location,
      city,
      specialRequests,
      addonIds
    } = await request.json()

    // Validate required fields
    if (!serviceId || !eventDate || !eventTime || !duration || !guestCount || !location || !city) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Get service details
    const service = await db.service.findUnique({
      where: { id: serviceId },
      include: {
        vendor: true,
        addons: true
      }
    })

    if (!service) {
      return NextResponse.json(
        { error: "Service not found" },
        { status: 404 }
      )
    }

    // Check vendor availability
    const availability = await db.vendorAvailability.findFirst({
      where: {
        vendorId: service.vendorId,
        date: new Date(eventDate),
        isAvailable: true
      }
    })

    if (!availability) {
      return NextResponse.json(
        { error: "Vendor not available on this date" },
        { status: 400 }
      )
    }

    // Calculate total amount
    let totalAmount = 0
    if (service.pricePerHour) {
      totalAmount = service.pricePerHour * duration
    } else if (service.pricePerEvent) {
      totalAmount = service.pricePerEvent
    }

    // Add addon costs
    let addonsCost = 0
    const selectedAddons = []
    
    if (addonIds && addonIds.length > 0) {
      for (const addonId of addonIds) {
        const addon = service.addons.find(a => a.id === addonId)
        if (addon && addon.isActive) {
          addonsCost += addon.price
          selectedAddons.push({
            addonId: addon.id,
            quantity: 1,
            price: addon.price
          })
        }
      }
    }

    totalAmount += addonsCost

    // Calculate advance amount (20% of total)
    const advanceAmount = Math.round(totalAmount * 0.2)

    // Create booking
    const booking = await db.booking.create({
      data: {
        customerId: session.user.id,
        vendorId: service.vendorId,
        serviceId,
        eventDate: new Date(eventDate),
        eventTime,
        duration,
        guestCount,
        location,
        city,
        totalAmount,
        advanceAmount,
        specialRequests,
        status: "PENDING"
      },
      include: {
        service: true,
        vendor: {
          include: {
            vendorProfile: true
          }
        }
      }
    })

    // Create booking add-ons if any
    if (selectedAddons.length > 0) {
      await db.bookingAddon.createMany({
        data: selectedAddons.map(addon => ({
          bookingId: booking.id,
          ...addon
        }))
      })
    }

    // Create notification for vendor
    await db.notification.create({
      data: {
        userId: service.vendorId,
        title: "New Booking Request",
        message: `You have a new booking request for ${service.name}`,
        type: "NEW_BOOKING",
        data: JSON.stringify({ bookingId: booking.id })
      }
    })

    return NextResponse.json({
      message: "Booking created successfully",
      booking: {
        ...booking,
        addons: selectedAddons
      }
    })
  } catch (error) {
    console.error("Booking creation error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const skip = (page - 1) * limit

    // Build where clause based on user role
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    const where: any = {}
    
    if (user.role === "CUSTOMER") {
      where.customerId = session.user.id
    } else if (user.role === "VENDOR") {
      where.vendorId = session.user.id
    }

    if (status) {
      where.status = status.toUpperCase()
    }

    const bookings = await db.booking.findMany({
      where,
      include: {
        service: true,
        customer: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        vendor: {
          select: {
            id: true,
            name: true,
            email: true,
            vendorProfile: true
          }
        },
        addons: {
          include: {
            addon: true
          }
        },
        payments: true,
        reviews: true
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit
    })

    const total = await db.booking.count({ where })

    return NextResponse.json({
      bookings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error("Bookings fetch error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}