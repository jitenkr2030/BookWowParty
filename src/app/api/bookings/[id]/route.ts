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

    const { status } = await request.json()
    const bookingId = params.id

    if (!status) {
      return NextResponse.json(
        { error: "Status is required" },
        { status: 400 }
      )
    }

    // Get booking details
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: {
        vendor: true,
        customer: true,
        service: true
      }
    })

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      )
    }

    // Check if user is the vendor for this booking
    if (booking.vendorId !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Update booking status
    const updatedBooking = await db.booking.update({
      where: { id: bookingId },
      data: { status }
    })

    // Create notification for customer
    let notificationTitle = ""
    let notificationMessage = ""
    
    switch (status) {
      case "CONFIRMED":
        notificationTitle = "Booking Confirmed"
        notificationMessage = `${booking.vendor.name} has confirmed your booking for ${booking.service.name}`
        break
      case "CANCELLED":
        notificationTitle = "Booking Cancelled"
        notificationMessage = `${booking.vendor.name} has cancelled your booking for ${booking.service.name}`
        break
      case "IN_PROGRESS":
        notificationTitle = "Service in Progress"
        notificationMessage = `${booking.vendor.name} has started providing ${booking.service.name}`
        break
      case "COMPLETED":
        notificationTitle = "Service Completed"
        notificationMessage = `${booking.vendor.name} has completed your booking for ${booking.service.name}. Please leave a review!`
        break
    }

    if (notificationTitle) {
      await db.notification.create({
        data: {
          userId: booking.customerId,
          title: notificationTitle,
          message: notificationMessage,
          type: "BOOKING_UPDATE",
          data: JSON.stringify({ bookingId, status })
        }
      })
    }

    return NextResponse.json({
      message: "Booking status updated successfully",
      booking: updatedBooking
    })
  } catch (error) {
    console.error("Booking status update error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}