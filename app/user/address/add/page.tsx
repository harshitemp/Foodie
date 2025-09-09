"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { UserRouteGuard } from "@/components/user-route-guard"
import { getCurrentUser } from "@/lib/user-auth"
import type { Address } from "@/lib/types"
import { MapPin, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

export default function AddAddressPage() {
  const [address, setAddress] = useState<Partial<Address>>({
    type: "Home",
    isDefault: false,
  })
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSaveAddress = async () => {
    const user = getCurrentUser()
    if (!user) return

    if (!address.street || !address.area || !address.city || !address.state || !address.pincode) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    const newAddress: Address = {
      id: Date.now().toString(),
      userId: user.id,
      type: address.type || "Home",
      street: address.street,
      area: address.area,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      landmark: address.landmark,
      isDefault: address.isDefault || false,
    }

    // Save to localStorage
    const existingAddresses = JSON.parse(localStorage.getItem(`addresses_${user.id}`) || "[]")

    // If this is set as default, remove default from other addresses
    if (newAddress.isDefault) {
      existingAddresses.forEach((addr: Address) => {
        addr.isDefault = false
      })
    }

    existingAddresses.push(newAddress)
    localStorage.setItem(`addresses_${user.id}`, JSON.stringify(existingAddresses))

    setIsLoading(false)
    toast({
      title: "Address Added",
      description: "Your delivery address has been successfully added.",
    })
    router.push("/user/profile")
  }

  return (
    <UserRouteGuard>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 p-4">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">Add Delivery Address</h1>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                New Address Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="type">Address Type</Label>
                <Select
                  value={address.type}
                  onValueChange={(value) => setAddress({ ...address, type: value as "Home" | "Work" | "Other" })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select address type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Home">Home</SelectItem>
                    <SelectItem value="Work">Work</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="street">Street Address *</Label>
                <Textarea
                  id="street"
                  placeholder="House/Flat/Office No., Building Name, Street Name"
                  value={address.street || ""}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="area">Area/Locality *</Label>
                <Input
                  id="area"
                  placeholder="Area, Locality"
                  value={address.area || ""}
                  onChange={(e) => setAddress({ ...address, area: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    placeholder="City"
                    value={address.city || ""}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="state">State *</Label>
                  <Input
                    id="state"
                    placeholder="State"
                    value={address.state || ""}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="pincode">PIN Code *</Label>
                <Input
                  id="pincode"
                  placeholder="PIN Code"
                  value={address.pincode || ""}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="landmark">Landmark (Optional)</Label>
                <Input
                  id="landmark"
                  placeholder="Nearby landmark"
                  value={address.landmark || ""}
                  onChange={(e) => setAddress({ ...address, landmark: e.target.value })}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isDefault"
                  checked={address.isDefault}
                  onCheckedChange={(checked) => setAddress({ ...address, isDefault: checked as boolean })}
                />
                <Label htmlFor="isDefault">Set as default address</Label>
              </div>

              <div className="flex gap-4 pt-4">
                <Button variant="outline" onClick={() => router.back()} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleSaveAddress} disabled={isLoading} className="flex-1">
                  {isLoading ? "Saving..." : "Save Address"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </UserRouteGuard>
  )
}
