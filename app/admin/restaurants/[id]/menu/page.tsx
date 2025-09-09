"use client"
import { useState, useEffect } from "react"
import type React from "react"

import { useRouter, useParams } from "next/navigation"
import { AdminRouteGuard } from "@/components/admin-route-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { dataService } from "@/lib/data-service"
import { ArrowLeft, Plus, Edit, Trash2, Save, Leaf, Drumstick } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"

export default function RestaurantMenuPage() {
  const router = useRouter()
  const params = useParams()
  const restaurantId = params.id as string

  const [restaurant, setRestaurant] = useState<any>(null)
  const [menuItems, setMenuItems] = useState<any[]>([])
  const [isAddingItem, setIsAddingItem] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    isVeg: true,
    isAvailable: true,
  })

  const categories = ["Starters", "Main Course", "Rice & Biryani", "Breads", "Desserts", "Beverages"]

  useEffect(() => {
    const restaurantData = dataService.getRestaurantById(restaurantId)
    if (restaurantData) {
      setRestaurant(restaurantData)
      setMenuItems(restaurantData.menu || [])
    }
  }, [restaurantId])

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      image: "",
      isVeg: true,
      isAvailable: true,
    })
    setIsAddingItem(false)
    setEditingItem(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const itemData = {
      ...formData,
      price: Number.parseFloat(formData.price) || 0,
      id: editingItem?.id || `item_${Date.now()}`,
    }

    let success = false
    if (editingItem) {
      success = dataService.updateMenuItem(restaurantId, itemData)
      if (success) toast.success("Menu item updated successfully!")
    } else {
      success = dataService.addMenuItem(restaurantId, itemData)
      if (success) toast.success("Menu item added successfully!")
    }

    if (success) {
      const updatedRestaurant = dataService.getRestaurantById(restaurantId)
      setMenuItems(updatedRestaurant?.menu || [])
      resetForm()
    } else {
      toast.error("Failed to save menu item")
    }
  }

  const handleEdit = (item: any) => {
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      image: item.image || "",
      isVeg: item.isVeg,
      isAvailable: item.isAvailable,
    })
    setEditingItem(item)
    setIsAddingItem(true)
  }

  const handleDelete = (itemId: string) => {
    if (confirm("Are you sure you want to delete this menu item?")) {
      const success = dataService.deleteMenuItem(restaurantId, itemId)
      if (success) {
        const updatedRestaurant = dataService.getRestaurantById(restaurantId)
        setMenuItems(updatedRestaurant?.menu || [])
        toast.success("Menu item deleted successfully!")
      } else {
        toast.error("Failed to delete menu item")
      }
    }
  }

  if (!restaurant) {
    return <div>Loading...</div>
  }

  return (
    <AdminRouteGuard>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <Button
                onClick={() => router.push("/admin/dashboard?tab=restaurants")}
                variant="ghost"
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Restaurants</span>
              </Button>
              <div className="text-right">
                <h1 className="text-xl font-semibold">{restaurant.name}</h1>
                <p className="text-sm text-gray-600">Menu Management</p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Menu Items List */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Menu Items ({menuItems.length})</h2>
                <Button
                  onClick={() => setIsAddingItem(true)}
                  className="bg-orange-600 hover:bg-orange-700 text-white flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Item</span>
                </Button>
              </div>

              <div className="space-y-4">
                {menuItems.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-4">
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden">
                          <Image src={item.image || "/placeholder.svg"} alt={item.name} fill className="object-cover" />
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            {item.isVeg ? (
                              <Leaf className="h-4 w-4 text-green-600" />
                            ) : (
                              <Drumstick className="h-4 w-4 text-red-600" />
                            )}
                            <h3 className="font-medium">{item.name}</h3>
                            <Badge variant="secondary">{item.category}</Badge>
                            {!item.isAvailable && <Badge variant="destructive">Unavailable</Badge>}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                          <p className="font-semibold text-lg">₹{item.price}</p>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Button onClick={() => handleEdit(item)} variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            onClick={() => handleDelete(item.id)}
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {menuItems.length === 0 && (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <p className="text-gray-600 mb-4">No menu items added yet</p>
                      <Button
                        onClick={() => setIsAddingItem(true)}
                        className="bg-orange-600 hover:bg-orange-700 text-white"
                      >
                        Add First Menu Item
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* Add/Edit Form */}
            {isAddingItem && (
              <div className="lg:col-span-1">
                <Card className="sticky top-8">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Plus className="h-5 w-5" />
                      <span>{editingItem ? "Edit Menu Item" : "Add Menu Item"}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Item Name *</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => handleInputChange("name", e.target.value)}
                          placeholder="Enter item name"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="category">Category *</Label>
                        <Select
                          value={formData.category}
                          onValueChange={(value) => handleInputChange("category", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="price">Price (₹) *</Label>
                        <Input
                          id="price"
                          type="number"
                          value={formData.price}
                          onChange={(e) => handleInputChange("price", e.target.value)}
                          placeholder="Enter price"
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={formData.description}
                          onChange={(e) => handleInputChange("description", e.target.value)}
                          placeholder="Enter item description"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="image">Image URL</Label>
                        <Input
                          id="image"
                          value={formData.image}
                          onChange={(e) => handleInputChange("image", e.target.value)}
                          placeholder="Enter image URL"
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="isVeg"
                          checked={formData.isVeg}
                          onCheckedChange={(checked) => handleInputChange("isVeg", checked)}
                        />
                        <Label htmlFor="isVeg">Vegetarian</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="isAvailable"
                          checked={formData.isAvailable}
                          onCheckedChange={(checked) => handleInputChange("isAvailable", checked)}
                        />
                        <Label htmlFor="isAvailable">Available</Label>
                      </div>

                      <div className="flex items-center space-x-2 pt-4">
                        <Button type="button" variant="outline" onClick={resetForm} className="flex-1 bg-transparent">
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          className="flex-1 bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center space-x-2"
                        >
                          <Save className="h-4 w-4" />
                          <span>{editingItem ? "Update" : "Add"}</span>
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>
    </AdminRouteGuard>
  )
}
