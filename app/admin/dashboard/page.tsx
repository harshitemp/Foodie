"use client"
import { useState, useEffect } from "react"
import { AdminRouteGuard } from "@/components/admin-route-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { clearAdminSession } from "@/lib/auth"
import { dataService } from "@/lib/data-service"
import type { Order, User, Analytics } from "@/lib/types"
import { useRouter } from "next/navigation"
import { LogOut, Users, ShoppingBag, TrendingUp, Download, Ban, UserCheck, Plus } from "lucide-react"
import Image from "next/image"
import { Star } from "lucide-react"

export default function AdminDashboardPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [restaurants, setRestaurants] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    // Load data
    setOrders(dataService.getOrders())
    setUsers(dataService.getUsers())
    setAnalytics(dataService.getAnalytics())
    setRestaurants(dataService.getRestaurants())
  }, [])

  const handleLogout = () => {
    clearAdminSession()
    router.push("/admin/login")
  }

  const handleOrderStatusUpdate = (orderId: string, newStatus: Order["status"]) => {
    const success = dataService.updateOrderStatus(orderId, newStatus)
    if (success) {
      setOrders(dataService.getOrders())
    }
  }

  const handleUserToggle = (userId: string) => {
    const success = dataService.toggleUserStatus(userId)
    if (success) {
      setUsers(dataService.getUsers())
    }
  }

  const exportToExcel = (type: "orders" | "users") => {
    let data: any[] = []
    let filename = ""

    if (type === "orders") {
      data = dataService.getOrdersForExport()
      filename = "orders_export.csv"
    } else {
      data = dataService.getUsersForExport()
      filename = "users_export.csv"
    }

    // Convert to CSV
    const headers = Object.keys(data[0] || {})
    const csvContent = [
      headers.join(","),
      ...data.map((row) => headers.map((header) => `"${row[header] || ""}"`).join(",")),
    ].join("\n")

    // Download file
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-800"
      case "confirmed":
        return "bg-blue-100 text-blue-800"
      case "preparing":
        return "bg-yellow-100 text-yellow-800"
      case "out_for_delivery":
        return "bg-purple-100 text-purple-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <AdminRouteGuard>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-600">FoodieExpress Management Portal</p>
              </div>
              <Button onClick={handleLogout} variant="outline" className="flex items-center space-x-2 bg-transparent">
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="orders">Orders</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="restaurants">Restaurants</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-lg p-6 text-white">
                <h2 className="text-2xl font-bold mb-2">Welcome to Admin Dashboard</h2>
                <p className="text-red-100">Manage your food delivery platform efficiently</p>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                    <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{orders.length}</div>
                    <p className="text-xs text-muted-foreground">All time orders</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{users.filter((u) => u.isActive).length}</div>
                    <p className="text-xs text-muted-foreground">Currently active</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">₹{analytics?.totalIncome.toFixed(2) || "0"}</div>
                    <p className="text-xs text-muted-foreground">All time revenue</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Platform Fees</CardTitle>
                    <Download className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">₹{analytics?.totalPlatformFees.toFixed(2) || "0"}</div>
                    <p className="text-xs text-muted-foreground">Total collected</p>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                  <CardDescription>Latest orders and their status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {orders.slice(0, 3).map((order) => {
                      const user = users.find((u) => u.id === order.userId)
                      const restaurant = dataService.getRestaurantById(order.restaurantId)
                      return (
                        <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">Order from {user?.nickname || "Unknown"}</p>
                            <p className="text-sm text-gray-600">
                              {restaurant?.name} - ₹{order.totalAmount.toFixed(2)}
                            </p>
                          </div>
                          <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Orders Tab */}
            <TabsContent value="orders" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Order Management</h3>
                  <p className="text-sm text-gray-600">View and manage all orders</p>
                </div>
                <Button onClick={() => exportToExcel("orders")} className="flex items-center space-x-2">
                  <Download className="h-4 w-4" />
                  <span>Export Orders</span>
                </Button>
              </div>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Restaurant</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map((order) => {
                        const user = users.find((u) => u.id === order.userId)
                        const restaurant = dataService.getRestaurantById(order.restaurantId)
                        return (
                          <TableRow key={order.id}>
                            <TableCell className="font-medium">{order.id}</TableCell>
                            <TableCell>{user?.nickname || "Unknown"}</TableCell>
                            <TableCell>{restaurant?.name || "Unknown"}</TableCell>
                            <TableCell>₹{order.totalAmount.toFixed(2)}</TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                            </TableCell>
                            <TableCell>{order.createdAt.toLocaleDateString("en-IN")}</TableCell>
                            <TableCell>
                              <Select
                                value={order.status}
                                onValueChange={(value) => handleOrderStatusUpdate(order.id, value as Order["status"])}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="confirmed">Confirmed</SelectItem>
                                  <SelectItem value="preparing">Preparing</SelectItem>
                                  <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
                                  <SelectItem value="delivered">Delivered</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Users Tab */}
            <TabsContent value="users" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">User Management</h3>
                  <p className="text-sm text-gray-600">Manage user accounts and permissions</p>
                </div>
                <Button onClick={() => exportToExcel("users")} className="flex items-center space-x-2">
                  <Download className="h-4 w-4" />
                  <span>Export Users</span>
                </Button>
              </div>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Join Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.id}</TableCell>
                          <TableCell>{user.nickname}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.phone}</TableCell>
                          <TableCell>
                            <Badge
                              className={user.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
                            >
                              {user.isActive ? "Active" : "Banned"}
                            </Badge>
                          </TableCell>
                          <TableCell>{user.createdAt.toLocaleDateString("en-IN")}</TableCell>
                          <TableCell>
                            <Button
                              onClick={() => handleUserToggle(user.id)}
                              variant="outline"
                              size="sm"
                              className="flex items-center space-x-1"
                            >
                              {user.isActive ? (
                                <>
                                  <Ban className="h-3 w-3" />
                                  <span>Ban</span>
                                </>
                              ) : (
                                <>
                                  <UserCheck className="h-3 w-3" />
                                  <span>Activate</span>
                                </>
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Restaurants Tab */}
            <TabsContent value="restaurants" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Restaurant Management</h3>
                  <p className="text-sm text-gray-600">Manage restaurants and their menus</p>
                </div>
                <Button
                  onClick={() => router.push("/admin/restaurants/add")}
                  className="flex items-center space-x-2 bg-orange-600 hover:bg-orange-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Restaurant</span>
                </Button>
              </div>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Restaurant</TableHead>
                        <TableHead>Cuisine</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Delivery Fee</TableHead>
                        <TableHead>Menu Items</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {restaurants.map((restaurant) => (
                        <TableRow key={restaurant.id}>
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <div className="relative w-10 h-10 rounded-lg overflow-hidden">
                                <Image
                                  src={restaurant.image || "/placeholder.svg"}
                                  alt={restaurant.name}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <div>
                                <p className="font-medium">{restaurant.name}</p>
                                <p className="text-sm text-gray-600">{restaurant.address}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{restaurant.cuisine}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span>{restaurant.rating}</span>
                            </div>
                          </TableCell>
                          <TableCell>₹{restaurant.deliveryFee}</TableCell>
                          <TableCell>{restaurant.menu?.length || 0} items</TableCell>
                          <TableCell>
                            <Badge className="bg-green-100 text-green-800">Active</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button
                                onClick={() => router.push(`/admin/restaurants/${restaurant.id}/menu`)}
                                variant="outline"
                                size="sm"
                              >
                                Manage Menu
                              </Button>
                              <Button
                                onClick={() => router.push(`/admin/restaurants/${restaurant.id}/edit`)}
                                variant="outline"
                                size="sm"
                              >
                                Edit
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Analytics & Reports</h3>
                  <p className="text-sm text-gray-600">Revenue insights and platform metrics</p>
                </div>
                <div className="flex space-x-2">
                  <Button
                    onClick={() => exportToExcel("orders")}
                    variant="outline"
                    className="flex items-center space-x-2"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export Orders</span>
                  </Button>
                  <Button
                    onClick={() => exportToExcel("users")}
                    variant="outline"
                    className="flex items-center space-x-2"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export Users</span>
                  </Button>
                </div>
              </div>

              {/* Analytics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-600">Total Income</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600">₹{analytics?.totalIncome.toFixed(2) || "0"}</div>
                    <p className="text-sm text-gray-500 mt-1">All completed orders</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-600">GST Collected</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-blue-600">₹{analytics?.totalGST.toFixed(2) || "0"}</div>
                    <p className="text-sm text-gray-500 mt-1">18% GST on orders</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-600">Platform Fees</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-purple-600">
                      ₹{analytics?.totalPlatformFees.toFixed(2) || "0"}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">₹5 per order</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-600">Total Items Sold</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-orange-600">{analytics?.totalItems || 0}</div>
                    <p className="text-sm text-gray-500 mt-1">Food items delivered</p>
                  </CardContent>
                </Card>
              </div>

              {/* Revenue Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Breakdown</CardTitle>
                  <CardDescription>Detailed analysis of income sources</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                      <div>
                        <p className="font-medium text-green-800">Food Sales</p>
                        <p className="text-sm text-green-600">Revenue from food items</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-800">
                          ₹
                          {(
                            (analytics?.totalIncome || 0) -
                            (analytics?.totalGST || 0) -
                            (analytics?.totalPlatformFees || 0)
                          ).toFixed(2)}
                        </p>
                        <p className="text-sm text-green-600">Base amount</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                      <div>
                        <p className="font-medium text-blue-800">GST Collection</p>
                        <p className="text-sm text-blue-600">18% tax on orders</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-800">₹{analytics?.totalGST.toFixed(2) || "0"}</p>
                        <p className="text-sm text-blue-600">Government tax</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                      <div>
                        <p className="font-medium text-purple-800">Platform Revenue</p>
                        <p className="text-sm text-purple-600">Service fees</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-purple-800">
                          ₹{analytics?.totalPlatformFees.toFixed(2) || "0"}
                        </p>
                        <p className="text-sm text-purple-600">Our earnings</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </AdminRouteGuard>
  )
}
