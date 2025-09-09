"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { UserRouteGuard } from "@/components/user-route-guard"
import { getCurrentUser, updateUserProfile } from "@/lib/user-auth"
import type { User, Address } from "@/lib/types"
import { MapPin, Edit, Save, X, Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editedUser, setEditedUser] = useState<Partial<User>>({})
  const [addresses, setAddresses] = useState<Address[]>([])
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      setUser(currentUser)
      setEditedUser({
        nickname: currentUser.nickname,
        email: currentUser.email,
        phone: currentUser.phone,
      })
      // Load saved addresses from localStorage
      const savedAddresses = localStorage.getItem(`addresses_${currentUser.id}`)
      if (savedAddresses) {
        setAddresses(JSON.parse(savedAddresses))
      }
    }
  }, [])

  const handleSaveProfile = () => {
    if (user && editedUser.nickname && editedUser.email && editedUser.phone) {
      const updatedUser = { ...user, ...editedUser }
      updateUserProfile(updatedUser)
      setUser(updatedUser)
      setIsEditing(false)
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      })
    }
  }

  const handleAddAddress = () => {
    router.push("/user/address/add")
  }

  const handleEditAddress = (addressId: string) => {
    router.push(`/user/address/edit/${addressId}`)
  }

  if (!user) {
    return <div>Loading...</div>
  }

  return (
    <UserRouteGuard>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
            <Button variant="outline" onClick={() => router.push("/user/home")}>
              Back to Home
            </Button>
          </div>

          {/* Profile Information */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">Profile Information</CardTitle>
              {!isEditing ? (
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsEditing(false)
                      setEditedUser({
                        nickname: user.nickname,
                        email: user.email,
                        phone: user.phone,
                      })
                    }}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleSaveProfile}>
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nickname">Nickname</Label>
                  {isEditing ? (
                    <Input
                      id="nickname"
                      value={editedUser.nickname || ""}
                      onChange={(e) => setEditedUser({ ...editedUser, nickname: e.target.value })}
                    />
                  ) : (
                    <p className="text-lg font-medium">{user.nickname}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  {isEditing ? (
                    <Input
                      id="email"
                      type="email"
                      value={editedUser.email || ""}
                      onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
                    />
                  ) : (
                    <p className="text-lg font-medium">{user.email}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  {isEditing ? (
                    <Input
                      id="phone"
                      value={editedUser.phone || ""}
                      onChange={(e) => setEditedUser({ ...editedUser, phone: e.target.value })}
                    />
                  ) : (
                    <p className="text-lg font-medium">{user.phone}</p>
                  )}
                </div>
                <div>
                  <Label>Account Status</Label>
                  <div className="mt-1">
                    <Badge variant={user.isActive ? "default" : "destructive"}>
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Addresses */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Delivery Addresses
              </CardTitle>
              <Button onClick={handleAddAddress}>
                <Plus className="w-4 h-4 mr-2" />
                Add Address
              </Button>
            </CardHeader>
            <CardContent>
              {addresses.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No delivery addresses added yet</p>
                  <Button variant="outline" className="mt-4 bg-transparent" onClick={handleAddAddress}>
                    Add Your First Address
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {addresses.map((address) => (
                    <div key={address.id} className="border rounded-lg p-4 flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold">{address.type}</h3>
                          {address.isDefault && <Badge variant="secondary">Default</Badge>}
                        </div>
                        <p className="text-gray-600">
                          {address.street}, {address.area}
                        </p>
                        <p className="text-gray-600">
                          {address.city}, {address.state} - {address.pincode}
                        </p>
                        {address.landmark && <p className="text-sm text-gray-500">Landmark: {address.landmark}</p>}
                      </div>
                      <Button variant="outline" size="sm" onClick={() => handleEditAddress(address.id)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Account Statistics */}
          <Card>
            <CardHeader>
              <CardTitle>Account Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-600">12</p>
                  <p className="text-sm text-gray-600">Total Orders</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">₹2,450</p>
                  <p className="text-sm text-gray-600">Total Spent</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">3</p>
                  <p className="text-sm text-gray-600">Favorite Restaurants</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">4.8</p>
                  <p className="text-sm text-gray-600">Average Rating</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </UserRouteGuard>
  )
}
