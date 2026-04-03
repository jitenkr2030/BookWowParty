'use client'

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { Calendar } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { PaymentForm } from "@/components/payment-form"
import { 
  Star, 
  MapPin, 
  Clock,
  Users,
  Heart,
  Calendar as CalendarIcon,
  ChefHat,
  Martini,
  Palette,
  Music,
  Camera,
  Users as UsersIcon,
  Check,
  Info,
  ArrowLeft,
  X
} from "lucide-react"
import Link from "next/link"

interface Service {
  id: string
  name: string
  description: string
  category: string
  pricePerHour?: number
  pricePerEvent?: number
  minGuests?: number
  maxGuests?: number
  duration?: number
  images?: string
  averageRating: number
  reviewCount: number
  vendor: {
    id: string
    name: string
    vendorProfile: {
      city: string
      experience?: number
      bio?: string
    }
  }
  addons?: Array<{
    id: string
    name: string
    price: number
  }>
}

export default function ServiceDetailPage() {
  const { data: session } = useSession()
  const params = useParams()
  const router = useRouter()
  const [service, setService] = useState<Service | null>(null)
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  
  // Booking form state
  const [eventDate, setEventDate] = useState<Date>()
  const [eventTime, setEventTime] = useState("")
  const [duration, setDuration] = useState(4)
  const [guestCount, setGuestCount] = useState(20)
  const [location, setLocation] = useState("")
  const [city, setCity] = useState("")
  const [specialRequests, setSpecialRequests] = useState("")
  const [selectedAddons, setSelectedAddons] = useState<string[]>([])

  useEffect(() => {
    if (params.id) {
      fetchService(params.id as string)
    }
  }, [params.id])

  const fetchService = async (id: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/services?search=${id}`)
      const data = await response.json()
      
      if (data.services && data.services.length > 0) {
        const serviceData = data.services.find((s: Service) => s.id === id)
        if (serviceData) {
          setService(serviceData)
          setCity(serviceData.vendor.vendorProfile.city)
        }
      }
    } catch (error) {
      console.error("Error fetching service:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleBooking = async () => {
    if (!session) {
      router.push('/auth/signin')
      return
    }

    if (!service || !eventDate || !eventTime || !location || !city) {
      alert("Please fill in all required fields")
      return
    }

    try {
      setBookingLoading(true)
      setPaymentError(null)
      
      const bookingData = {
        serviceId: service.id,
        eventDate: eventDate.toISOString(),
        eventTime,
        duration,
        guestCount,
        location,
        city,
        specialRequests,
        addonIds: selectedAddons
      }

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      })

      const result = await response.json()

      if (response.ok) {
        setCreatedBookingId(result.booking.id)
        setShowBookingForm(false)
        setShowPaymentForm(true)
        
        // Reset form
        setEventDate(undefined)
        setEventTime("")
        setDuration(4)
        setGuestCount(20)
        setLocation("")
        setSpecialRequests("")
        setSelectedAddons([])
      } else {
        alert(result.error || 'Failed to create booking')
      }
    } catch (error) {
      console.error("Booking error:", error)
      alert('Failed to create booking. Please try again.')
    } finally {
      setBookingLoading(false)
    }
  }

  const handlePaymentSuccess = () => {
    setShowPaymentForm(false)
    alert('Payment successful! Your booking has been confirmed.')
    router.push('/bookings')
  }

  const handlePaymentError = (error: string) => {
    setPaymentError(error)
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'CHEF': return ChefHat
      case 'BARTENDER': return Martini
      case 'DECORATOR': return Palette
      case 'DJ': return Music
      case 'PHOTOGRAPHER': return Camera
      default: return UsersIcon
    }
  }

  const calculatePrice = () => {
    if (!service) return 0
    
    let basePrice = 0
    if (service.pricePerHour) {
      basePrice = service.pricePerHour * duration
    } else if (service.pricePerEvent) {
      basePrice = service.pricePerEvent
    }

    const addonsPrice = selectedAddons.reduce((total, addonId) => {
      const addon = service.addons?.find(a => a.id === addonId)
      return total + (addon?.price || 0)
    }, 0)

    return basePrice + addonsPrice
  }

  const toggleAddon = (addonId: string) => {
    setSelectedAddons(prev => 
      prev.includes(addonId) 
        ? prev.filter(id => id !== addonId)
        : [...prev, addonId]
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Service not found</h2>
          <Link href="/services">
            <Button>Back to Services</Button>
          </Link>
        </div>
      </div>
    )
  }

  const CategoryIcon = getCategoryIcon(service.category)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/services" className="flex items-center space-x-2 text-gray-600 hover:text-purple-600">
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Services</span>
            </Link>
            
            <div className="flex items-center space-x-4">
              {session && (
                <Avatar className="w-8 h-8">
                  <AvatarImage src={session.user?.image || ""} />
                  <AvatarFallback>{session.user?.name?.[0]}</AvatarFallback>
                </Avatar>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Service Header */}
            <Card>
              <div className="relative h-64 bg-gradient-to-br from-purple-100 to-pink-100 rounded-t-lg flex items-center justify-center">
                <CategoryIcon className="w-24 h-24 text-purple-600" />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-4 right-4 bg-white/80 hover:bg-white"
                >
                  <Heart className="w-4 h-4" />
                </Button>
              </div>
              
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <Badge variant="secondary" className="mb-2">
                      {service.category}
                    </Badge>
                    <h1 className="text-2xl font-bold mb-2">{service.name}</h1>
                    <p className="text-gray-600">{service.description}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-6 text-sm text-gray-500 mb-6">
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                    <span className="font-medium">{service.averageRating}</span>
                    <span className="ml-1">({service.reviewCount} reviews)</span>
                  </div>
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {service.vendor.vendorProfile.city}
                  </div>
                  {service.vendor.vendorProfile.experience && (
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {service.vendor.vendorProfile.experience} years experience
                    </div>
                  )}
                </div>

                <div className="border-t pt-6">
                  <h3 className="font-semibold mb-3">About {service.vendor.name}</h3>
                  <p className="text-gray-600">
                    {service.vendor.vendorProfile.bio || "Professional service provider with excellent track record."}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Pricing Information */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {service.pricePerHour && (
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span>Per Hour</span>
                      <span className="font-semibold text-lg">₹{service.pricePerHour}</span>
                    </div>
                  )}
                  {service.pricePerEvent && (
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span>Per Event</span>
                      <span className="font-semibold text-lg">₹{service.pricePerEvent}</span>
                    </div>
                  )}
                  {service.minGuests && service.maxGuests && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="w-4 h-4 mr-2" />
                      Suitable for {service.minGuests} - {service.maxGuests} guests
                    </div>
                  )}
                  {service.duration && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      Typical duration: {service.duration} hours
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Add-ons */}
            {service.addons && service.addons.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Available Add-ons</CardTitle>
                  <CardDescription>Enhance your service with these additional options</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {service.addons.map((addon) => (
                      <div key={addon.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Checkbox
                            id={addon.id}
                            checked={selectedAddons.includes(addon.id)}
                            onCheckedChange={() => toggleAddon(addon.id)}
                          />
                          <label htmlFor={addon.id} className="font-medium cursor-pointer">
                            {addon.name}
                          </label>
                        </div>
                        <span className="font-semibold">₹{addon.price}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>
                  {showPaymentForm ? "Complete Payment" : "Book This Service"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {showPaymentForm && createdBookingId ? (
                  <div className="space-y-4">
                    {paymentError && (
                      <div className="bg-red-50 p-3 rounded-lg text-red-700 text-sm">
                        {paymentError}
                      </div>
                    )}
                    
                    <PaymentForm
                      bookingId={createdBookingId}
                      amount={Math.round(calculatePrice() * 0.2)} // 20% advance
                      isAdvance={true}
                      onPaymentSuccess={handlePaymentSuccess}
                      onPaymentError={handlePaymentError}
                    />
                    
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => setShowPaymentForm(false)}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Cancel Payment
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        ₹{service.pricePerHour || service.pricePerEvent}
                      </div>
                      <div className="text-sm text-gray-600">
                        {service.pricePerHour ? 'per hour' : 'per event'}
                      </div>
                    </div>

                    <Button 
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                      onClick={() => setShowBookingForm(true)}
                    >
                      Book Now
                    </Button>

                    <div className="text-xs text-gray-500 text-center">
                      20% advance payment required • Free cancellation up to 24 hours before
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Booking Form */}
            {showBookingForm && !showPaymentForm && (
              <Card className="sticky top-24 mt-6">
                <CardHeader>
                  <CardTitle>Booking Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Event Date *</label>
                    <Input
                      type="date"
                      value={eventDate ? eventDate.toISOString().split('T')[0] : ''}
                      onChange={(e) => setEventDate(new Date(e.target.value))}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Event Time *</label>
                    <Input
                      type="time"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Duration (hours)</label>
                    <Select value={duration.toString()} onValueChange={(value) => setDuration(parseInt(value))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2">2 hours</SelectItem>
                        <SelectItem value="3">3 hours</SelectItem>
                        <SelectItem value="4">4 hours</SelectItem>
                        <SelectItem value="5">5 hours</SelectItem>
                        <SelectItem value="6">6 hours</SelectItem>
                        <SelectItem value="8">8 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Number of Guests *</label>
                    <Input
                      type="number"
                      value={guestCount}
                      onChange={(e) => setGuestCount(parseInt(e.target.value))}
                      min={service.minGuests || 1}
                      max={service.maxGuests || 1000}
                    />
                    {service.minGuests && service.maxGuests && (
                      <div className="text-xs text-gray-500 mt-1">
                        Min: {service.minGuests}, Max: {service.maxGuests} guests
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Event Location *</label>
                    <Input
                      placeholder="Enter full address"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">City *</label>
                    <Input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Special Requests</label>
                    <Textarea
                      placeholder="Any special requirements or preferences..."
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-2">
                      <span>Base Price</span>
                      <span>₹{service.pricePerHour ? service.pricePerHour * duration : service.pricePerEvent}</span>
                    </div>
                    {selectedAddons.length > 0 && (
                      <div className="flex justify-between items-center mb-2">
                        <span>Add-ons</span>
                        <span>
                          ₹{selectedAddons.reduce((total, addonId) => {
                            const addon = service.addons?.find(a => a.id === addonId)
                            return total + (addon?.price || 0)
                          }, 0)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between items-center font-bold text-lg pt-2 border-t">
                      <span>Total</span>
                      <span className="text-purple-600">₹{calculatePrice()}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      Advance (20%): ₹{Math.round(calculatePrice() * 0.2)}
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setShowBookingForm(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                      onClick={handleBooking}
                      disabled={bookingLoading}
                    >
                      {bookingLoading ? 'Creating...' : 'Continue to Payment'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}