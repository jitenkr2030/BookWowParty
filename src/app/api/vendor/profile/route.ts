import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

// GET vendor profile
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const profile = await db.vendorProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        }
      }
    })

    if (!profile) {
      return NextResponse.json(
        { error: "Vendor profile not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ profile })
  } catch (error) {
    console.error("Profile fetch error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PATCH vendor profile
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { bio, experience, location, city, state, pincode } = await request.json()

    // Check if vendor profile exists
    const existingProfile = await db.vendorProfile.findUnique({
      where: { userId: session.user.id }
    })

    let profile
    if (existingProfile) {
      // Update existing profile
      profile = await db.vendorProfile.update({
        where: { userId: session.user.id },
        data: {
          ...(bio !== undefined && { bio }),
          ...(experience !== undefined && { experience }),
          ...(location !== undefined && { location }),
          ...(city !== undefined && { city }),
          ...(state !== undefined && { state }),
          ...(pincode !== undefined && { pincode }),
        }
      })
    } else {
      // Create new profile
      profile = await db.vendorProfile.create({
        data: {
          userId: session.user.id,
          bio: bio || "",
          experience: experience || 0,
          location: location || "",
          city: city || "",
          state: state || "",
          pincode: pincode || "",
        }
      })
    }

    return NextResponse.json({ profile })
  } catch (error) {
    console.error("Profile update error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}