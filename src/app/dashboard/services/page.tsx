'use client'

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  Plus,
  Edit,
  Trash2,
  Star,
  MapPin,
  Users,
  Clock,
  Save,
  X,
  Image as ImageIcon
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
  featured: boolean
  averageRating: number
  reviewCount: number
  addons: Array<{
    id: string
    name: string
    price: number
  }>
}

const serviceCategories = [
  { value: "CHEF", label: "Professional Chef" },
  { value: "BARTENDER", label: "Bartender" },
  { value: "DECORATOR", label: "Decorator" },
  { value: "DJ", label: "DJ / Music" },
  { value: "PHOTOGRAPHER", label: "Photographer" },
  { value: "ENTERTAINER", label: "Entertainer" },
  { value: "CLEANER", label: "Cleaning Service" },
  { value: "WAITER", label: "Waiter / Service Staff" },
]

export default function VendorServicesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    pricePerHour: "",
    pricePerEvent: "",
    minGuests: "",
    maxGuests: "",
    duration: "",
    featured: false
  })

  const [addons, setAddons] = useState([
    { name: "", price: "" }
  ])

  useEffect(() => {
    if (status === "loading") return
    
    if (!session) {
      router.push('/auth/signin')
      return
    }

    if (session.user?.role !== "VENDOR") {
      router.push('/')
      return
    }

    fetchServices()
  }, [session, status, router])

  const fetchServices = async () => {
    try {
      setLoading(true)
      
      const response = await fetch('/api/vendor/services')
      if (response.ok) {
        const data = await response.json()
        setServices(data.services || [])
      }
    } catch (error) {
      console.error("Error fetching services:", error)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category: "",
      pricePerHour: "",
      pricePerEvent: "",
      minGuests: "",
      maxGuests: "",
      duration: "",
      featured: false
    })
    setAddons([{ name: "", price: "" }])
    setEditingService(null)
    setShowAddForm(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const serviceData = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        pricePerHour: formData.pricePerHour ? parseFloat(formData.pricePerHour) : undefined,
        pricePerEvent: formData.pricePerEvent ? parseFloat(formData.pricePerEvent) : undefined,
        minGuests: formData.minGuests ? parseInt(formData.minGuests) : undefined,
        maxGuests: formData.maxGuests ? parseInt(formData.maxGuests) : undefined,
        duration: formData.duration ? parseInt(formData.duration) : undefined,
        featured: formData.featured,
        addons: addons.filter(addon => addon.name && addon.price).map(addon => ({
          name: addon.name,
          price: parseFloat(addon.price)
        }))
      }

      const url = editingService ? `/api/vendor/services/${editingService.id}` : '/api/vendor/services'
      const method = editingService ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serviceData),
      })

      if (response.ok) {
        resetForm()
        fetchServices()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to save service')
      }
    } catch (error) {
      console.error("Error saving service:", error)
      alert('Failed to save service. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (service: Service) => {
    setEditingService(service)
    setFormData({
      name: service.name,
      description: service.description,
      category: service.category,
      pricePerHour: service.pricePerHour?.toString() || "",
      pricePerEvent: service.pricePerEvent?.toString() || "",
      minGuests: service.minGuests?.toString() || "",
      maxGuests: service.maxGuests?.toString() || "",
      duration: service.duration?.toString() || "",
      featured: service.featured
    })
    
    if (service.addons.length > 0) {
      setAddons(service.addons.map(addon => ({
        name: addon.name,
        price: addon.price.toString()
      })))
    }
    
    setShowAddForm(true)
  }

  const handleDelete = async (serviceId: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return

    try {
      const response = await fetch(`/api/vendor/services/${serviceId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        fetchServices()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to delete service')
      }
    } catch (error) {
      console.error("Error deleting service:", error)
      alert('Failed to delete service. Please try again.')
    }
  }

  const addAddonField = () => {
    setAddons([...addons, { name: "", price: "" }])
  }

  const updateAddon = (index: number, field: 'name' | 'price', value: string) => {
    const newAddons = [...addons]
    newAddons[index][field] = value
    setAddons(newAddons)
  }

  const removeAddon = (index: number) => {
    setAddons(addons.filter((_, i) => i !== index))
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  if (!session || session.user?.role !== "VENDOR") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-4">This page is only for vendors.</p>
          <Button onClick={() => router.push('/')}>Go Home</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center space-x-2 text-gray-600 hover:text-purple-600">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">BookWowParty</span>
            </Link>
            
            <div className="flex items-center space-x-4">
              <Link href="/dashboard/profile">
                <Button variant="ghost" size="sm">Profile</Button>
              </Link>
              <div className="flex items-center space-x-3">
                <span className="text-sm font-medium">{session.user?.name}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Services</h1>
            <p className="text-gray-600">Manage your service offerings</p>
          </div>
          <Button onClick={() => setShowAddForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Service
          </Button>
        </div>

        {/* Add/Edit Service Form */}
        {showAddForm && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>
                  {editingService ? 'Edit Service' : 'Add New Service'}
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={resetForm}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Service Name *</label>
                    <Input
                      placeholder="e.g., Continental Cuisine Expert"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Category *</label>
                    <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {serviceCategories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description *</label>
                  <Textarea
                    placeholder="Describe your service in detail..."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Price per Hour (₹)</label>
                    <Input
                      type="number"
                      placeholder="2000"
                      value={formData.pricePerHour}
                      onChange={(e) => setFormData(prev => ({ ...prev, pricePerHour: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Price per Event (₹)</label>
                    <Input
                      type="number"
                      placeholder="15000"
                      value={formData.pricePerEvent}
                      onChange={(e) => setFormData(prev => ({ ...prev, pricePerEvent: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Min Guests</label>
                    <Input
                      type="number"
                      placeholder="10"
                      value={formData.minGuests}
                      onChange={(e) => setFormData(prev => ({ ...prev, minGuests: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Max Guests</label>
                    <Input
                      type="number"
                      placeholder="100"
                      value={formData.maxGuests}
                      onChange={(e) => setFormData(prev => ({ ...prev, maxGuests: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Duration (hours)</label>
                    <Input
                      type="number"
                      placeholder="4"
                      value={formData.duration}
                      onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="featured"
                    checked={formData.featured}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, featured: checked as boolean }))}
                  />
                  <label htmlFor="featured" className="text-sm font-medium">
                    Feature this service on homepage
                  </label>
                </div>

                {/* Add-ons */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <label className="text-sm font-medium">Service Add-ons</label>
                    <Button type="button" variant="outline" size="sm" onClick={addAddonField}>
                      <Plus className="w-4 h-4 mr-1" />
                      Add Add-on
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {addons.map((addon, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <Input
                          placeholder="Add-on name"
                          value={addon.name}
                          onChange={(e) => updateAddon(index, 'name', e.target.value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          placeholder="Price"
                          value={addon.price}
                          onChange={(e) => updateAddon(index, 'price', e.target.value)}
                          className="w-32"
                        />
                        {addons.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeAddon(index)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saving}>
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {editingService ? 'Update Service' : 'Add Service'}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Services List */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <Card key={service.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <Badge variant="secondary" className="mb-2">
                      {serviceCategories.find(c => c.value === service.category)?.label}
                    </Badge>
                    <CardTitle className="text-lg">{service.name}</CardTitle>
                  </div>
                  {service.featured && (
                    <Badge className="bg-yellow-100 text-yellow-800">Featured</Badge>
                  )}
                </div>
                <CardDescription className="line-clamp-2">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Price:</span>
                    <span className="font-semibold text-purple-600">
                      {service.pricePerHour ? `₹${service.pricePerHour}/hr` : `₹${service.pricePerEvent}/event`}
                    </span>
                  </div>
                  
                  {service.minGuests && service.maxGuests && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Guests:</span>
                      <span className="text-sm">{service.minGuests} - {service.maxGuests}</span>
                    </div>
                  )}

                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                      <span>{service.averageRating}</span>
                    </div>
                    <span>({service.reviewCount} reviews)</span>
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(service)}>
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleDelete(service.id)} className="text-red-600 hover:text-red-700">
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {services.length === 0 && !showAddForm && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No services yet</h3>
            <p className="text-gray-600 mb-4">Add your first service to start receiving bookings.</p>
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Service
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}