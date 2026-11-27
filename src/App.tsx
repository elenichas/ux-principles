import { useCallback, useState } from "react"
import { TooltipProvider } from "@/components/ui/tooltip"
import { CanvasProvider } from "@/canvas/CanvasProvider"
import { Board, useShortcuts } from "@/board/Board"
import { Minimap } from "@/chrome/Minimap"
import { ShortcutsPanel } from "@/chrome/ShortcutsPanel"
import { Sidebar } from "@/chrome/Sidebar"
import { Toolbar, TopBar } from "@/chrome/Toolbar"
import { useTheme } from "@/chrome/theme"
import { RecordView } from "@/record/RecordView"

function Workspace() {
  const [theme, setTheme] = useTheme()
  const [help, setHelp] = useState(false)
  const toggleHelp = useCallback(() => setHelp((h) => !h), [])
  const closeHelp = useCallback(() => setHelp(false), [])
  useShortcuts(toggleHelp)

  return (
    <main className="relative h-full w-full overflow-hidden">
      {/* Chrome first: its layout effects (e.g. sidebar insets) run before the board fits the first frame. */}
      <Sidebar />
      <TopBar theme={theme} onTheme={setTheme} />
      <Toolbar onShowShortcuts={toggleHelp} />
      <Minimap />
      <ShortcutsPanel open={help} onClose={closeHelp} />
      <Board />
    </main>
  )
}

const recordId = new URLSearchParams(window.location.search).get("record")

export default function App() {
  if (recordId) return <RecordView id={recordId} />
  return (
    <CanvasProvider>
      <TooltipProvider delayDuration={400}>
        <Workspace />
      </TooltipProvider>
    </CanvasProvider>
  )
}
