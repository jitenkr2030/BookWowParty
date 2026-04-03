import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const city = searchParams.get("city")
    const search = searchParams.get("search")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const skip = (page - 1) * limit

    // Build where clause
    const where: any = {
      isActive: true,
      vendor: {
        isActive: true
      }
    }

    if (category) {
      where.category = category.toUpperCase()
    }

    if (city) {
      where.vendor.vendorProfile.city = {
        contains: city,
        mode: "insensitive"
      }
    }

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive"
          }
        },
        {
          description: {
            contains: search,
            mode: "insensitive"
          }
        },
        {
          vendor: {
            name: {
              contains: search,
              mode: "insensitive"
            }
          }
        }
      ]
    }

    // Get services with vendor info and reviews
    const services = await db.service.findMany({
      where,
      include: {
        vendor: {
          include: {
            vendorProfile: true
          }
        },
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
      orderBy: [
        { featured: "desc" },
        { createdAt: "desc" }
      ],
      skip,
      take: limit
    })

    // Calculate average rating for each service
    const servicesWithRating = services
      .filter(service => service.vendor.vendorProfile?.kycVerified) // Only show verified vendors
      .map(service => {
      const totalRating = service.reviews.reduce((sum, review) => sum + review.rating, 0)
      const averageRating = service.reviews.length > 0 ? totalRating / service.reviews.length : 0
      
      return {
        ...service,
        averageRating: parseFloat(averageRating.toFixed(1)),
        reviewCount: service._count.reviews,
        vendor: {
          ...service.vendor,
          vendorProfile: service.vendor.vendorProfile
        }
      }
    })

    // Get total count for pagination
    const total = await db.service.count({ where })

    return NextResponse.json({
      services: servicesWithRating,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error("Services fetch error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}