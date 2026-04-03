'use client'

import { useState } from "react"
import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Search, 
  MapPin, 
  Calendar, 
  Star, 
  Users, 
  ChefHat, 
  Music, 
  Camera, 
  Palette, 
  Martini,
  Sparkles,
  ArrowRight,
  CheckCircle,
  TrendingUp,
  Clock,
  Heart
} from "lucide-react"

export default function Home() {
  const { data: session, status } = useSession()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCity, setSelectedCity] = useState("")

  const services = [
    {
      icon: ChefHat,
      title: "Professional Chefs",
      description: "Expert chefs for any cuisine and occasion",
      color: "bg-orange-100 text-orange-600"
    },
    {
      icon: Martini,
      title: "Bartenders & Mixologists",
      description: "Craft cocktails and premium bar service",
      color: "bg-blue-100 text-blue-600"
    },
    {
      icon: Palette,
      title: "Party Decorators",
      description: "Stunning decorations for memorable events",
      color: "bg-purple-100 text-purple-600"
    },
    {
      icon: Music,
      title: "DJs & Entertainers",
      description: "Music and entertainment to keep the party alive",
      color: "bg-pink-100 text-pink-600"
    },
    {
      icon: Camera,
      title: "Photographers",
      description: "Capture your special moments professionally",
      color: "bg-green-100 text-green-600"
    },
    {
      icon: Users,
      title: "Event Staff",
      description: "Waiters, cleaners, and support staff",
      color: "bg-yellow-100 text-yellow-600"
    }
  ]

  const featuredVendors = [
    {
      id: 1,
      name: "Chef Rajesh Kumar",
      service: "Continental Cuisine Expert",
      rating: 4.8,
      reviews: 124,
      price: "₹2,000/day",
      image: "/api/placeholder/100/100"
    },
    {
      id: 2,
      name: "Mixology Masters",
      service: "Premium Bartending Service",
      rating: 4.9,
      reviews: 89,
      price: "₹1,500/event",
      image: "/api/placeholder/100/100"
    },
    {
      id: 3,
      name: "Dream Decorations",
      service: "Theme Party Specialists",
      rating: 4.7,
      reviews: 156,
      price: "₹5,000+",
      image: "/api/placeholder/100/100"
    }
  ]

  const howItWorks = [
    {
      step: 1,
      title: "Search & Discover",
      description: "Find the perfect vendors for your event in your city"
    },
    {
      step: 2,
      title: "Book Instantly",
      description: "Check availability and book with just a few clicks"
    },
    {
      step: 3,
      title: "Enjoy Your Party",
      description: "Sit back and enjoy while professionals handle everything"
    }
  ]

  const cities = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Jaipur"]

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">BookWowParty</span>
            </div>
            
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#services" className="text-gray-600 hover:text-purple-600 transition">Services</a>
              <a href="#how-it-works" className="text-gray-600 hover:text-purple-600 transition">How it Works</a>
              <a href="#vendors" className="text-gray-600 hover:text-purple-600 transition">Top Vendors</a>
            </nav>

            <div className="flex items-center space-x-4">
              {status === "loading" ? (
                <div className="w-20 h-8 bg-gray-200 rounded animate-pulse" />
              ) : session ? (
                <div className="flex items-center space-x-3">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={session.user?.image || ""} />
                    <AvatarFallback>{session.user?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium hidden md:block">{session.user?.name}</span>
                  
                  {session.user?.role === "VENDOR" && (
                    <Link href="/dashboard">
                      <Button variant="outline" size="sm">Dashboard</Button>
                    </Link>
                  )}
                  
                  {session.user?.role === "ADMIN" && (
                    <Link href="/admin">
                      <Button variant="outline" size="sm">Admin Panel</Button>
                    </Link>
                  )}
                  
                  <Button variant="outline" size="sm" onClick={() => signOut()}>
                    Sign Out
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm" onClick={() => signIn()}>
                    Sign In
                  </Button>
                  <Button size="sm" onClick={() => signIn()}>
                    Sign Up
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <Badge className="mb-4 bg-purple-100 text-purple-700 hover:bg-purple-100">
            🎉 Uber for Party Services
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Book Amazing
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">
              {" "}Party Services
            </span>
            <br />
            Instantly
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            From chefs to decorators, DJs to photographers - book everything you need for the perfect party, all in one place.
          </p>

          {/* Search Bar */}
          <div className="bg-white rounded-2xl shadow-xl p-2 max-w-2xl mx-auto mb-8">
            <div className="flex flex-col md:flex-row gap-2">
              <div className="flex-1 flex items-center px-4">
                <Search className="w-5 h-5 text-gray-400 mr-3" />
                <Input
                  placeholder="What service do you need?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="border-0 focus-visible:ring-0 text-lg"
                />
              </div>
              <div className="flex items-center px-4 border-l">
                <MapPin className="w-5 h-5 text-gray-400 mr-3" />
                <select 
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="outline-none bg-transparent text-lg"
                >
                  <option value="">Select City</option>
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-8 py-3 text-lg" onClick={() => window.location.href = '/services'}>
                Search
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500">
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
              Verified Professionals
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 text-blue-500 mr-1" />
              Instant Booking
            </div>
            <div className="flex items-center">
              <TrendingUp className="w-4 h-4 text-purple-500 mr-1" />
              Best Prices
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Complete Party Solutions
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need to throw an unforgettable party
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer group">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${service.color} group-hover:scale-110 transition-transform`}>
                    <service.icon className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-xl">{service.title}</CardTitle>
                  <CardDescription className="text-gray-600">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" className="w-full justify-between group-hover:bg-purple-50" onClick={() => window.location.href = '/services'}>
                    Explore Services
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How BookWowParty Works
            </h2>
            <p className="text-xl text-gray-600">
              Get your party planned in 3 simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {howItWorks.map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Vendors */}
      <section id="vendors" className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Top Rated Vendors
            </h2>
            <p className="text-xl text-gray-600">
              Trusted by thousands of party organizers
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {featuredVendors.map((vendor) => (
              <Card key={vendor.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={vendor.image} />
                      <AvatarFallback>{vendor.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{vendor.name}</h3>
                      <p className="text-gray-600 text-sm mb-2">{vendor.service}</p>
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center">
                          <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                          <span className="font-medium">{vendor.rating}</span>
                          <span className="text-gray-500 ml-1">({vendor.reviews})</span>
                        </div>
                        <span className="text-purple-600 font-medium">{vendor.price}</span>
                      </div>
                    </div>
                  </div>
                  <Button className="w-full mt-4" variant="outline">
                    View Profile
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700" onClick={() => window.location.href = '/services'}>
              View All Vendors
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Plan Your Perfect Party?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of satisfied customers who've made their events unforgettable
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="bg-white text-purple-600 hover:bg-gray-100">
              Book a Service
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-purple-600">
              Become a Vendor
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">BookWowParty</span>
              </div>
              <p className="text-gray-400">
                Your one-stop solution for amazing party services.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Services</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">Chef Services</a></li>
                <li><a href="#" className="hover:text-white transition">Party Decoration</a></li>
                <li><a href="#" className="hover:text-white transition">Bartenders</a></li>
                <li><a href="#" className="hover:text-white transition">Entertainment</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">About Us</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
                <li><a href="#" className="hover:text-white transition">Careers</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition">Safety</a></li>
                <li><a href="#" className="hover:text-white transition">Terms</a></li>
                <li><a href="#" className="hover:text-white transition">Privacy</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 BookWowParty. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}