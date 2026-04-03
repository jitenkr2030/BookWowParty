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

    const formData = await request.formData()
    const file = formData.get('document') as File

    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      )
    }

    // Validate file type and size
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
    const maxSize = 10 * 1024 * 1024 // 10MB

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Only JPG, PNG, and PDF files are allowed." },
        { status: 400 }
      )
    }

    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File size too large. Maximum size is 10MB." },
        { status: 400 }
      )
    }

    // In a real application, you would upload the file to a cloud storage service
    // For demo purposes, we'll just simulate the upload and store the filename
    const documentUrl = `/uploads/kyc/${session.user.id}_${Date.now()}_${file.name}`

    // Update vendor profile with KYC document
    const profile = await db.vendorProfile.update({
      where: { userId: session.user.id },
      data: {
        kycDocument: documentUrl,
        // In a real app, you might not auto-verify, but for demo we'll set it to true
        kycVerified: true
      }
    })

    return NextResponse.json({
      message: "KYC document uploaded successfully",
      documentUrl,
      kycVerified: profile.kycVerified
    })
  } catch (error) {
    console.error("KYC upload error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}