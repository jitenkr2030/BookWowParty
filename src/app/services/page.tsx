'use client'

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Search, 
  MapPin, 
  Star, 
  Filter,
  Calendar,
  Users,
  Clock,
  Heart,
  ChefHat,
  Martini,
  Palette,
  Music,
  Camera,
  Users as UsersIcon
} from "lucide-react"
import Link from "next/link"

const serviceCategories = [
  { value: "CHEF", label: "Professional Chefs", icon: ChefHat },
  { value: "BARTENDER", label: "Bartenders", icon: Martini },
  { value: "DECORATOR", label: "Decorators", icon: Palette },
  { value: "DJ", label: "DJs & Music", icon: Music },
  { value: "PHOTOGRAPHER", label: "Photographers", icon: Camera },
  { value: "ENTERTAINER", label: "Entertainers", icon: UsersIcon },
]

const cities = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Jaipur"]

interface Service {
  id: string
  name: string
  description: string
  category: string
  pricePerHour?: number
  pricePerEvent?: number
  images?: string
  averageRating: number
  reviewCount: number
  vendor: {
    id: string
    name: string
    vendorProfile: {
      city: string
      experience?: number
    }
  }
}

export default function ServicesPage() {
  const { data: session } = useSession()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [selectedCity, setSelectedCity] = useState("")
  const [sortBy, setSortBy] = useState("rating")

  useEffect(() => {
    fetchServices()
  }, [searchQuery, selectedCategory, selectedCity, sortBy])

  const fetchServices = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (searchQuery) params.append("search", searchQuery)
      if (selectedCategory) params.append("category", selectedCategory)
      if (selectedCity) params.append("city", selectedCity)
      
      const response = await fetch(`/api/services?${params.toString()}`)
      const data = await response.json()
      
      if (data.services) {
        // Sort services based on selected criteria
        const sortedServices = [...data.services].sort((a: Service, b: Service) => {
          switch (sortBy) {
            case "rating":
              return b.averageRating - a.averageRating
            case "price-low":
              return (a.pricePerHour || a.pricePerEvent || 0) - (b.pricePerHour || b.pricePerEvent || 0)
            case "price-high":
              return (b.pricePerHour || b.pricePerEvent || 0) - (a.pricePerHour || a.pricePerEvent || 0)
            case "reviews":
              return b.reviewCount - a.reviewCount
            default:
              return 0
          }
        })
        
        setServices(sortedServices)
      }
    } catch (error) {
      console.error("Error fetching services:", error)
    } finally {
      setLoading(false)
    }
  }

  const getCategoryIcon = (category: string) => {
    const cat = serviceCategories.find(c => c.value === category)
    return cat ? cat.icon : UsersIcon
  }

  const getCategoryLabel = (category: string) => {
    const cat = serviceCategories.find(c => c.value === category)
    return cat ? cat.label : category
  }

  const formatPrice = (service: Service) => {
    if (service.pricePerHour) {
      return `₹${service.pricePerHour}/hour`
    }
    if (service.pricePerEvent) {
      return `₹${service.pricePerEvent}/event`
    }
    return "Price on request"
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">BookWowParty</span>
            </Link>
            
            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/" className="text-gray-600 hover:text-purple-600 transition">Home</Link>
              <Link href="/services" className="text-purple-600 font-medium">Services</Link>
              <Link href="/bookings" className="text-gray-600 hover:text-purple-600 transition">My Bookings</Link>
            </nav>

            {session && (
              <div className="flex items-center space-x-3">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={session.user?.image || ""} />
                  <AvatarFallback>{session.user?.name?.[0]}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium hidden md:block">{session.user?.name}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Search and Filters */}
      <section className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Search services, vendors, or cuisines..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 text-lg"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48 h-12">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Categories</SelectItem>
                  {serviceCategories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger className="w-40 h-12">
                  <SelectValue placeholder="All Cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Cities</SelectItem>
                  {cities.map((city) => (
                    <SelectItem key={city} value={city}>
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40 h-12">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rating">Top Rated</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="reviews">Most Reviews</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters */}
          <div className="flex flex-wrap gap-2 mt-4">
            {searchQuery && (
              <Badge variant="secondary" className="gap-1">
                Search: {searchQuery}
                <button onClick={() => setSearchQuery("")}>×</button>
              </Badge>
            )}
            {selectedCategory && (
              <Badge variant="secondary" className="gap-1">
                {getCategoryLabel(selectedCategory)}
                <button onClick={() => setSelectedCategory("")}>×</button>
              </Badge>
            )}
            {selectedCity && (
              <Badge variant="secondary" className="gap-1">
                {selectedCity}
                <button onClick={() => setSelectedCity("")}>×</button>
              </Badge>
            )}
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            {searchQuery || selectedCategory || selectedCity ? "Search Results" : "All Services"}
          </h1>
          <p className="text-gray-600">
            {loading ? "Loading..." : `${services.length} services found`}
          </p>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                <CardContent className="p-6">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No services found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your filters or search terms</p>
            <Button onClick={() => {
              setSearchQuery("")
              setSelectedCategory("")
              setSelectedCity("")
            }}>
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => {
              const CategoryIcon = getCategoryIcon(service.category)
              return (
                <Card key={service.id} className="hover:shadow-lg transition-shadow group cursor-pointer">
                  <div className="relative">
                    <div className="h-48 bg-gradient-to-br from-purple-100 to-pink-100 rounded-t-lg flex items-center justify-center">
                      <CategoryIcon className="w-16 h-16 text-purple-600" />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-3 right-3 bg-white/80 hover:bg-white"
                    >
                      <Heart className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <Badge variant="secondary" className="mb-2">
                          {getCategoryLabel(service.category)}
                        </Badge>
                        <h3 className="font-semibold text-lg mb-1">{service.name}</h3>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                          {service.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        {service.vendor.vendorProfile.city}
                      </div>
                      {service.vendor.vendorProfile.experience && (
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {service.vendor.vendorProfile.experience}y exp
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                        <span className="font-medium">{service.averageRating}</span>
                        <span className="text-gray-500 ml-1">({service.reviewCount})</span>
                      </div>
                      <div className="text-purple-600 font-semibold">
                        {formatPrice(service)}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Avatar className="w-6 h-6">
                        <AvatarFallback className="text-xs">
                          {service.vendor.name[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm text-gray-600">{service.vendor.name}</span>
                    </div>

                    <Button className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700" onClick={() => window.location.href = `/services/${service.id}`}>
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}