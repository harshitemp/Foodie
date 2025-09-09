export interface AdminSession {
  userId: string
  loginTime: string
}

export const getAdminSession = (): AdminSession | null => {
  if (typeof window === "undefined") return null

  try {
    const session = localStorage.getItem("adminSession")
    if (!session) return null

    const parsed = JSON.parse(session) as AdminSession

    // Check if session is still valid (24 hours)
    const loginTime = new Date(parsed.loginTime)
    const now = new Date()
    const hoursDiff = (now.getTime() - loginTime.getTime()) / (1000 * 60 * 60)

    if (hoursDiff > 24) {
      localStorage.removeItem("adminSession")
      return null
    }

    return parsed
  } catch {
    localStorage.removeItem("adminSession")
    return null
  }
}

export const clearAdminSession = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("adminSession")
  }
}

export const isAdminAuthenticated = (): boolean => {
  return getAdminSession() !== null
}
