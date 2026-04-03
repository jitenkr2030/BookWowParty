import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Check if user is admin
    const adminUser = await db.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    })

    if (!adminUser || adminUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      )
    }

    const { action } = await request.json()
    const userId = params.id

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      )
    }

    let updateData: any = {}

    switch (action) {
      case 'verify':
        updateData = {
          vendorProfile: {
            update: {
              kycVerified: true
            }
          }
        }
        break
      case 'block':
        updateData = { isActive: false }
        break
      case 'unblock':
        updateData = { isActive: true }
        break
      default:
        return NextResponse.json(
          { error: "Invalid action" },
          { status: 400 }
        )
    }

    const updatedUser = await db.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        vendorProfile: true
      }
    })

    // Create admin action log
    await db.adminAction.create({
      data: {
        adminId: session.user.id,
        action: action.toUpperCase(),
        targetId: userId,
        targetType: "USER",
        details: `Performed ${action} action on user ${updatedUser.name}`
      }
    })

    return NextResponse.json({
      message: `User ${action}d successfully`,
      user: updatedUser
    })
  } catch (error) {
    console.error("User action error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}