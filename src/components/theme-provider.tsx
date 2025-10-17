"use client"

import * as React from "react"
import { type ThemeProviderProps } from "next-themes/dist/types"

// Re-implementing next-themes provider functionality as it is not available in the environment.
const storageKey = "theme"

const ThemeContext = React.createContext<
  | {
      theme: string
      setTheme: (theme: string) => void
    }
  | undefined
>(undefined)

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const [theme, setTheme] = React.useState<string>(() => {
    if (typeof window === "undefined") {
      return props.defaultTheme || "system"
    }
    return window.localStorage.getItem(storageKey) || props.defaultTheme || "system"
  })

  React.useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")
    
    let effectiveTheme = theme
    if (theme === "system") {
      effectiveTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
    }
    
    root.classList.add(effectiveTheme)
    
    if (typeof window !== "undefined") {
      window.localStorage.setItem(storageKey, theme)
    }
  }, [theme])

  const value = {
    theme: theme,
    setTheme: (theme: string) => {
      setTheme(theme)
    },
  }

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const context = React.useContext(ThemeContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}
