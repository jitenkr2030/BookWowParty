import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create users
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@bookwowparty.com',
      name: 'Admin User',
      role: 'ADMIN',
      isVerified: true,
    },
  })

  const customerUser = await prisma.user.create({
    data: {
      email: 'customer@example.com',
      name: 'John Customer',
      role: 'CUSTOMER',
      isVerified: true,
    },
  })

  // Create vendors
  const vendor1 = await prisma.user.create({
    data: {
      email: 'chef.rajesh@example.com',
      name: 'Rajesh Kumar',
      role: 'VENDOR',
      isVerified: true,
    },
  })

  const vendorProfile1 = await prisma.vendorProfile.create({
    data: {
      userId: vendor1.id,
      bio: 'Expert chef with 10+ years of experience in continental and Indian cuisine',
      experience: 10,
      location: 'Mumbai, Maharashtra',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      kycVerified: true,
    },
  })

  const vendor2 = await prisma.user.create({
    data: {
      email: 'mixology.masters@example.com',
      name: 'Vikram Singh',
      role: 'VENDOR',
      isVerified: true,
    },
  })

  const vendorProfile2 = await prisma.vendorProfile.create({
    data: {
      userId: vendor2.id,
      bio: 'Professional mixologist and bartender specializing in craft cocktails',
      experience: 8,
      location: 'Bangalore, Karnataka',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560001',
      kycVerified: true,
    },
  })

  const vendor3 = await prisma.user.create({
    data: {
      email: 'dream.decor@example.com',
      name: 'Priya Sharma',
      role: 'VENDOR',
      isVerified: true,
    },
  })

  const vendorProfile3 = await prisma.vendorProfile.create({
    data: {
      userId: vendor3.id,
      bio: 'Creative event decorator specializing in theme parties and weddings',
      experience: 12,
      location: 'Delhi, NCR',
      city: 'Delhi',
      state: 'Delhi',
      pincode: '110001',
      kycVerified: true,
    },
  })

  // Create services
  const service1 = await prisma.service.create({
    data: {
      vendorId: vendor1.id,
      name: 'Continental Cuisine Expert',
      description: 'Authentic continental dishes including Italian, French, and Mediterranean cuisine. Perfect for dinner parties and special occasions.',
      category: 'CHEF',
      pricePerHour: 2000,
      minGuests: 10,
      maxGuests: 100,
      duration: 4,
      images: JSON.stringify(['/api/placeholder/400/300']),
      featured: true,
    },
  })

  const service2 = await prisma.service.create({
    data: {
      vendorId: vendor1.id,
      name: 'Indian Traditional Feast',
      description: 'Traditional Indian cuisine from various regions. Includes appetizers, main course, and desserts.',
      category: 'CHEF',
      pricePerEvent: 15000,
      minGuests: 20,
      maxGuests: 200,
      duration: 6,
      images: JSON.stringify(['/api/placeholder/400/300']),
    },
  })

  const service3 = await prisma.service.create({
    data: {
      vendorId: vendor2.id,
      name: 'Premium Cocktails & Bar Service',
      description: 'Professional bartending service with craft cocktails, mocktails, and premium bar setup.',
      category: 'BARTENDER',
      pricePerHour: 1500,
      minGuests: 15,
      maxGuests: 150,
      duration: 4,
      images: JSON.stringify(['/api/placeholder/400/300']),
      featured: true,
    },
  })

  const service4 = await prisma.service.create({
    data: {
      vendorId: vendor3.id,
      name: 'Theme Party Decoration',
      description: 'Complete theme party decoration including balloons, lighting, backdrops, and props.',
      category: 'DECORATOR',
      pricePerEvent: 25000,
      minGuests: 30,
      maxGuests: 300,
      duration: 8,
      images: JSON.stringify(['/api/placeholder/400/300']),
      featured: true,
    },
  })

  const service5 = await prisma.service.create({
    data: {
      vendorId: vendor2.id,
      name: 'Wedding Bar Service',
      description: 'Complete bar setup for weddings with trained staff and premium liquor selection.',
      category: 'BARTENDER',
      pricePerEvent: 35000,
      minGuests: 50,
      maxGuests: 500,
      duration: 8,
      images: JSON.stringify(['/api/placeholder/400/300']),
    },
  })

  // Create service add-ons
  await prisma.serviceAddon.createMany({
    data: [
      {
        serviceId: service1.id,
        name: 'Special Ingredients Import',
        price: 5000,
      },
      {
        serviceId: service1.id,
        name: 'Kitchen Equipment Rental',
        price: 2000,
      },
      {
        serviceId: service3.id,
        name: 'Premium Liquor Package',
        price: 10000,
      },
      {
        serviceId: service3.id,
        name: 'Glassware Rental',
        price: 1500,
      },
      {
        serviceId: service4.id,
        name: 'Flower Arrangements',
        price: 8000,
      },
      {
        serviceId: service4.id,
        name: 'LED Lighting Setup',
        price: 5000,
      },
    ],
  })

  // Create sample bookings
  const booking1 = await prisma.booking.create({
    data: {
      customerId: customerUser.id,
      vendorId: vendor1.id,
      serviceId: service1.id,
      eventDate: new Date('2024-12-25'),
      eventTime: '19:00',
      duration: 4,
      guestCount: 25,
      location: 'Andheri, Mumbai',
      city: 'Mumbai',
      totalAmount: 8000,
      advanceAmount: 2000,
      status: 'COMPLETED',
    },
  })

  const booking2 = await prisma.booking.create({
    data: {
      customerId: customerUser.id,
      vendorId: vendor2.id,
      serviceId: service3.id,
      eventDate: new Date('2024-11-15'),
      eventTime: '20:00',
      duration: 5,
      guestCount: 40,
      location: 'Indiranagar, Bangalore',
      city: 'Bangalore',
      totalAmount: 7500,
      advanceAmount: 2000,
      status: 'CONFIRMED',
    },
  })

  // Create reviews
  await prisma.review.createMany({
    data: [
      {
        bookingId: booking1.id,
        customerId: customerUser.id,
        vendorId: vendor1.id,
        serviceId: service1.id,
        rating: 5,
        comment: 'Amazing food and service! Chef Rajesh made our anniversary dinner truly special.',
        images: JSON.stringify(['/api/placeholder/200/200']),
      },
      {
        bookingId: booking2.id,
        customerId: customerUser.id,
        vendorId: vendor2.id,
        serviceId: service3.id,
        rating: 4,
        comment: 'Great cocktails and professional service. Vikram knows his stuff!',
      },
    ],
  })

  // Create vendor availability
  const today = new Date()
  for (let i = 0; i < 90; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() + i)
    
    // Random availability for demo
    const isAvailable = Math.random() > 0.3
    
    try {
      await prisma.vendorAvailability.create({
        data: {
          vendorId: vendorProfile1.id,
          date,
          isAvailable,
          notes: isAvailable ? 'Available for bookings' : 'Booked for private event',
        },
      })
    } catch (e) {
      // Ignore duplicate errors
    }
    
    try {
      await prisma.vendorAvailability.create({
        data: {
          vendorId: vendorProfile2.id,
          date,
          isAvailable: Math.random() > 0.2,
        },
      })
    } catch (e) {
      // Ignore duplicate errors
    }
    
    try {
      await prisma.vendorAvailability.create({
        data: {
          vendorId: vendorProfile3.id,
          date,
          isAvailable: Math.random() > 0.25,
        },
      })
    } catch (e) {
      // Ignore duplicate errors
    }
  }

  console.log('✅ Database seeded successfully!')
  console.log(`👤 Admin: ${adminUser.email}`)
  console.log(`👤 Customer: ${customerUser.email}`)
  console.log(`👨‍🍳 Vendors: ${vendor1.email}, ${vendor2.email}, ${vendor3.email}`)
  console.log(`🎉 Services: ${5} created`)
  console.log(`📅 Bookings: ${2} created`)
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })