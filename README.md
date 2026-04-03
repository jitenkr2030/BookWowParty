# 🎉 BookWowParty.com - Uber for Party Services

A comprehensive platform that makes booking party services as easy as booking a ride! Connect customers with professional chefs, decorators, bartenders, entertainers, and more for unforgettable events.

## 🌟 Features

### 🎯 For Customers
- **🔍 Smart Discovery**: Search services by category, location, price, and availability
- **⚡ Instant Booking**: Book services in real-time with instant confirmation
- **💳 Secure Payments**: Multiple payment methods (Cards, UPI, Wallets)
- **📱 Mobile-First**: Beautiful, responsive design that works on all devices
- **⭐ Verified Reviews**: Read authentic reviews and ratings from real customers
- **📅 Booking Management**: Track all your bookings in one place

### 👨‍🍳 For Vendors
- **📊 Service Management**: Create and manage your service offerings
- **📅 Calendar Integration**: Set your availability and manage bookings
- **💰 Earnings Dashboard**: Track your revenue and performance
- **🔔 Real-time Notifications**: Get instant booking alerts
- **⭐ Profile Building**: Showcase your experience and build your brand
- **📈 Analytics**: Monitor your business growth and customer satisfaction

### 🛠️ For Administrators
- **👥 User Management**: Verify vendors and manage user accounts
- **📈 Platform Analytics**: Monitor revenue, bookings, and growth metrics
- **🔍 Oversight Tools**: Manage disputes and ensure platform quality
- **💰 Revenue Tracking**: Monitor commission and platform earnings
- **🔧 System Configuration**: Complete control over platform settings

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Bun or npm/yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/jitenkr2030/BookWowParty.git
   cd BookWowParty
   ```

2. **Install dependencies**
   ```bash
   bun install
   # or
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Set up the database**
   ```bash
   bun run db:push
   bun run db:generate
   ```

5. **Seed the database with sample data**
   ```bash
   bunx tsx prisma/seed.ts
   ```

6. **Start the development server**
   ```bash
   bun run dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
BookWowParty/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes
│   │   ├── dashboard/         # Vendor dashboard
│   │   ├── admin/             # Admin panel
│   │   ├── services/          # Service pages
│   │   └── auth/              # Authentication
│   ├── components/            # Reusable React components
│   │   └── ui/               # shadcn/ui components
│   ├── lib/                   # Utility functions
│   └── types/                 # TypeScript type definitions
├── prisma/                    # Database schema and migrations
├── public/                    # Static assets
└── docs/                      # Documentation
```

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **Components**: shadcn/ui
- **Icons**: Lucide React
- **State Management**: Zustand + TanStack Query

### Backend
- **API**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js v4
- **File Upload**: Native handling (cloud storage ready)

### Development Tools
- **Package Manager**: Bun
- **Linting**: ESLint with Next.js config
- **Type Checking**: TypeScript strict mode

## 📊 Database Schema

The platform uses a comprehensive database schema with 12+ interconnected models:

- **Users** - Customer, Vendor, and Admin accounts
- **Services** - Party service offerings with categories
- **Bookings** - Complete booking management system
- **Payments** - Transaction processing and tracking
- **Reviews** - Rating and review system
- **Notifications** - Real-time user notifications
- **VendorProfiles** - Detailed vendor information
- **Earnings** - Vendor revenue tracking
- And more...

## 🔐 Authentication & Security

- **Role-Based Access Control** (Customer/Vendor/Admin)
- **Secure Session Management** with NextAuth.js
- **API Route Protection** with middleware
- **Input Validation** and sanitization
- **KYC Verification** for vendors
- **Secure Payment Processing**

## 💳 Payment Integration

The platform includes a complete payment system:

- **Multiple Payment Methods**: Credit/Debit Cards, UPI, Digital Wallets
- **Secure Processing**: PCI-compliant payment handling
- **Transaction Tracking**: Complete payment history and status
- **Refund Management**: Automated and manual refund processing
- **Commission Calculation**: Automatic platform fee deduction

## 🎨 UI/UX Features

- **Modern Design**: Clean, professional interface with gradients
- **Responsive Layout**: Mobile-first approach with breakpoints
- **Interactive Elements**: Smooth animations and micro-interactions
- **Accessibility**: WCAG compliant with semantic HTML
- **Dark Mode Support**: Theme switching capability
- **Loading States**: Skeleton screens and progress indicators

## 📱 User Roles & Access

### Customer
- Browse and search services
- Book and manage appointments
- Make secure payments
- Leave reviews and ratings
- Track booking history

### Vendor
- Manage service offerings
- Set availability and pricing
- Accept/reject booking requests
- Track earnings and analytics
- Communicate with customers

### Administrator
- User management and verification
- Platform analytics and reporting
- Revenue and commission tracking
- Dispute resolution
- System configuration

## 🚀 Deployment

### Environment Setup
1. **Production Database**: Configure your production database URL
2. **Authentication**: Set up NextAuth.js secrets and providers
3. **Payment Gateway**: Configure payment provider credentials
4. **File Storage**: Set up cloud storage for uploads

### Build Commands
```bash
# Build for production
bun run build

# Start production server
bun run start
```

### Environment Variables
```env
# Database
DATABASE_URL="your-production-database-url"

# NextAuth.js
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="your-secret-key"

# Payment Gateway (optional)
RAZORPAY_KEY_ID="your-razorpay-key"
RAZORPAY_KEY_SECRET="your-razorpay-secret"

# File Upload (optional)
CLOUDINARY_CLOUD_NAME="your-cloudinary-name"
CLOUDINARY_API_KEY="your-cloudinary-key"
CLOUDINARY_API_SECRET="your-cloudinary-secret"
```

## 🧪 Testing

```bash
# Run linting
bun run lint

# Type checking
bun run type-check

# Database operations
bun run db:push     # Push schema changes
bun run db:generate # Generate Prisma client
bun run db:reset    # Reset database
```

## 📈 Business Model

### Revenue Streams
1. **Commission Fees**: 10-25% per booking
2. **Featured Listings**: Paid promotion for vendors
3. **Subscription Plans**: Premium vendor features
4. **Service Packages**: Markup on bundled services

### Value Proposition
- **For Customers**: Convenient, reliable party service booking
- **For Vendors**: Increased visibility and booking opportunities
- **For Platform**: Scalable marketplace business model

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- 📧 Email: support@bookwowparty.com
- 🐛 Issues: [GitHub Issues](https://github.com/jitenkr2030/BookWowParty/issues)
- 📖 Documentation: [Wiki](https://github.com/jitenkr2030/BookWowParty/wiki)

## 🌟 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components by [shadcn/ui](https://ui.shadcn.com/)
- Database with [Prisma](https://www.prisma.io/)
- Authentication by [NextAuth.js](https://next-auth.js.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)

---

## 🎊 Ready to Party?

**BookWowParty.com** - Making every celebration unforgettable, one booking at a time! 🎉

*Transforming the party services industry with technology, one event at a time.*