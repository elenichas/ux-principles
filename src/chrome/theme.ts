import { useEffect, useState } from "react"

export type Theme = "light" | "dark" | "system"

const KEY = "ux-principles-theme"

function read(): Theme {
  try {
    const v = localStorage.getItem(KEY)
    if (v === "light" || v === "dark" || v === "system") return v
  } catch {
    /* storage unavailable */
  }
  return "system"
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(read)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && mq.matches)
      document.documentElement.classList.toggle("dark", dark)
    }
    apply()
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      /* storage unavailable */
    }
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [theme])

  return [theme, setTheme] as const
}
