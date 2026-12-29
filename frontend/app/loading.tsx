import { LoadingPanel } from "@/components/loading-panel"

export default function AppLoading() {
  return (
    <LoadingPanel
      fullScreen
      title="Loading RevPilot..."
      subtitle="Launching autonomous AI workforce"
    />
  )
}
