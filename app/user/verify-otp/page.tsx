"use client"
import { useState, useEffect } from "react"
import type React from "react"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, ArrowLeft, RefreshCw } from "lucide-react"
import { dataService } from "@/lib/data-service"
import Link from "next/link"

export default function VerifyOTPPage() {
  const [otp, setOtp] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [contact, setContact] = useState("")
  const [loginFlow, setLoginFlow] = useState("")
  const [timeLeft, setTimeLeft] = useState(600) // 10 minutes
  const router = useRouter()

  useEffect(() => {
    // Get contact and flow from session
    const storedContact = sessionStorage.getItem("loginContact")
    const storedFlow = sessionStorage.getItem("loginFlow")

    if (!storedContact || !storedFlow) {
      router.push("/user/login")
      return
    }

    setContact(storedContact)
    setLoginFlow(storedFlow)

    // Start countdown timer
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [router])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleResendOTP = async () => {
    if (timeLeft > 0) return

    try {
      const newOtp = dataService.generateOTP(contact)
      console.log(`[v0] Resent OTP for ${contact}: ${newOtp}`) // For demo purposes
      setTimeLeft(600) // Reset timer
      setSuccess("OTP resent successfully!")
      setError("")
    } catch (err) {
      setError("Failed to resend OTP. Please try again.")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setIsLoading(true)

    try {
      if (!otp.trim() || otp.length !== 6) {
        setError("Please enter a valid 6-digit OTP")
        return
      }

      // Verify OTP
      const isValid = dataService.verifyOTP(contact, otp.trim())

      if (!isValid) {
        setError("Invalid or expired OTP. Please try again.")
        return
      }

      if (loginFlow === "signup") {
        // Create new user account
        const signupData = sessionStorage.getItem("signupData")
        if (!signupData) {
          setError("Signup data not found. Please start over.")
          return
        }

        const userData = JSON.parse(signupData)
        const newUser = dataService.createUser({
          email: userData.email.trim(),
          phone: userData.phone.trim(),
          nickname: userData.nickname.trim(),
          isActive: true,
        })

        // Store user session
        localStorage.setItem(
          "userSession",
          JSON.stringify({
            userId: newUser.id,
            email: newUser.email,
            nickname: newUser.nickname,
            loginTime: new Date().toISOString(),
          }),
        )

        setSuccess("Account created successfully! Redirecting...")
      } else {
        // Login existing user
        const user = dataService.getUserByContact(contact)
        if (!user) {
          setError("User not found. Please try again.")
          return
        }

        // Store user session
        localStorage.setItem(
          "userSession",
          JSON.stringify({
            userId: user.id,
            email: user.email,
            nickname: user.nickname,
            loginTime: new Date().toISOString(),
          }),
        )

        setSuccess("Login successful! Redirecting...")
      }

      // Clear session storage
      sessionStorage.removeItem("loginContact")
      sessionStorage.removeItem("loginFlow")
      sessionStorage.removeItem("signupData")

      // Redirect to home page
      setTimeout(() => {
        router.push("/user/home")
      }, 1500)
    } catch (err) {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (!contact) {
    return null // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            href={loginFlow === "signup" ? "/user/signup" : "/user/login"}
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Link>
        </div>

        <Card className="shadow-lg border-0">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <Shield className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">Verify OTP</CardTitle>
            <CardDescription className="text-gray-600">
              We've sent a 6-digit code to <br />
              <span className="font-medium text-gray-900">{contact}</span>
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertDescription className="text-red-700">{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="border-green-200 bg-green-50">
                  <AlertDescription className="text-green-700">{success}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="otp" className="text-sm font-medium text-gray-700">
                  Enter OTP
                </Label>
                <Input
                  id="otp"
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  className="h-11 text-center text-2xl tracking-widest"
                  maxLength={6}
                  disabled={isLoading}
                />
                <p className="text-xs text-gray-500 text-center">
                  {timeLeft > 0 ? `Code expires in ${formatTime(timeLeft)}` : "Code has expired"}
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-orange-600 hover:bg-orange-700 text-white font-medium"
                disabled={isLoading || otp.length !== 6}
              >
                {isLoading ? "Verifying..." : "Verify OTP"}
              </Button>
            </form>

            {/* Resend OTP */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600 mb-2">Didn't receive the code?</p>
              <Button
                onClick={handleResendOTP}
                variant="outline"
                size="sm"
                disabled={timeLeft > 0}
                className="flex items-center space-x-2 mx-auto"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{timeLeft > 0 ? `Resend in ${formatTime(timeLeft)}` : "Resend OTP"}</span>
              </Button>
            </div>

            {/* Demo OTP */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Demo OTP:</h4>
              <p className="text-sm text-gray-600">For testing, check the browser console for the generated OTP</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
