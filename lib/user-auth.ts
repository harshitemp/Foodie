export interface UserSession {
  userId: string
  email: string
  nickname: string
  loginTime: string
}

export interface User {
  id: string
  email: string
  nickname: string
}

export const getUserSession = (): UserSession | null => {
  if (typeof window === "undefined") return null

  try {
    const session = localStorage.getItem("userSession")
    if (!session) return null

    const parsed = JSON.parse(session) as UserSession

    // Check if session is still valid (7 days)
    const loginTime = new Date(parsed.loginTime)
    const now = new Date()
    const daysDiff = (now.getTime() - loginTime.getTime()) / (1000 * 60 * 60 * 24)

    if (daysDiff > 7) {
      localStorage.removeItem("userSession")
      return null
    }

    return parsed
  } catch {
    localStorage.removeItem("userSession")
    return null
  }
}

export const clearUserSession = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("userSession")
    localStorage.removeItem("currentUser")
  }
}

export const isUserAuthenticated = (): boolean => {
  return getUserSession() !== null
}

export const getCurrentUser = (): User | null => {
  if (typeof window === "undefined") return null

  try {
    const userData = localStorage.getItem("currentUser")
    if (!userData) return null

    const user = JSON.parse(userData) as User

    // Verify session is still valid
    const session = getUserSession()
    if (!session || session.userId !== user.id) {
      localStorage.removeItem("currentUser")
      return null
    }

    return user
  } catch {
    localStorage.removeItem("currentUser")
    return null
  }
}

export const updateUserProfile = (updatedUser: User): void => {
  if (typeof window === "undefined") return

  try {
    // Update user data in localStorage
    localStorage.setItem("currentUser", JSON.stringify(updatedUser))

    // Update session data if needed
    const session = getUserSession()
    if (session) {
      const updatedSession: UserSession = {
        ...session,
        email: updatedUser.email,
        nickname: updatedUser.nickname,
      }
      localStorage.setItem("userSession", JSON.stringify(updatedSession))
    }
  } catch (error) {
    console.error("Failed to update user profile:", error)
  }
}
