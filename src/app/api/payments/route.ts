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

    const { bookingId, amount, paymentMethod } = await request.json()

    if (!bookingId || !amount || !paymentMethod) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Get booking details
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: {
        service: true,
        customer: true,
        vendor: true
      }
    })

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      )
    }

    // Verify booking belongs to the user
    if (booking.customerId !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Create payment record
    const payment = await db.payment.create({
      data: {
        bookingId,
        amount,
        paymentMethod,
        status: "PENDING",
        transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      }
    })

    // Simulate payment processing (in production, integrate with actual payment gateway)
    // For demo purposes, we'll auto-approve payments
    const isPaymentSuccessful = Math.random() > 0.1 // 90% success rate for demo

    if (isPaymentSuccessful) {
      // Update payment status
      await db.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAID",
          paymentDate: new Date()
        }
      })

      // Update booking status if this is advance payment
      const existingPayments = await db.payment.findMany({
        where: { bookingId, status: "PAID" }
      })

      if (existingPayments.length === 1) {
        // First payment - update booking to confirmed
        await db.booking.update({
          where: { id: bookingId },
          data: { status: "CONFIRMED" }
        })

        // Create notification for vendor
        await db.notification.create({
          data: {
            userId: booking.vendorId,
            title: "Payment Received",
            message: `Advance payment of ₹${amount} received for ${booking.service.name}`,
            type: "PAYMENT_RECEIVED",
            data: JSON.stringify({ bookingId, paymentId: payment.id })
          }
        })

        // Create notification for customer
        await db.notification.create({
          data: {
            userId: booking.customerId,
            title: "Payment Successful",
            message: `Your payment of ₹${amount} has been processed successfully`,
            type: "PAYMENT_SUCCESS",
            data: JSON.stringify({ bookingId, paymentId: payment.id })
          }
        })
      }

      // Check if full payment is made
      const totalPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0) + amount
      if (totalPaid >= booking.totalAmount) {
        await db.booking.update({
          where: { id: bookingId },
          data: { status: "CONFIRMED" }
        })
      }

      return NextResponse.json({
        success: true,
        message: "Payment processed successfully",
        payment: {
          id: payment.id,
          amount,
          status: "PAID",
          transactionId: payment.transactionId
        }
      })
    } else {
      // Payment failed
      await db.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED" }
      })

      return NextResponse.json(
        { error: "Payment failed. Please try again." },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error("Payment processing error:", error)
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
    const bookingId = searchParams.get("bookingId")

    if (!bookingId) {
      return NextResponse.json(
        { error: "Booking ID is required" },
        { status: 400 }
      )
    }

    // Verify booking belongs to the user
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      select: { customerId: true }
    })

    if (!booking || booking.customerId !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const payments = await db.payment.findMany({
      where: { bookingId },
      orderBy: { createdAt: "desc" }
    })

    return NextResponse.json({ payments })
  } catch (error) {
    console.error("Payments fetch error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}