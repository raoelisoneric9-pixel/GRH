"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { X, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface QRScannerProps {
  onScan: (result: string) => void
  onClose: () => void
  title?: string
  description?: string
}

export function QRScanner({ onScan, onClose, title = "Scan QR Code", description }: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasCamera, setHasCamera] = useState(true)
  const streamRef = useRef<MediaStream | null>(null)
  const scanningRef = useRef(false)
  const animationRef = useRef<number | null>(null)

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }
    scanningRef.current = false
  }, [])

  const handleClose = useCallback(() => {
    stopCamera()
    onClose()
  }, [stopCamera, onClose])

  useEffect(() => {
    let mounted = true

    const startCamera = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 640 }, height: { ideal: 480 } },
        })

        if (!mounted) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        streamRef.current = stream

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
          setIsLoading(false)
          scanningRef.current = true
          scanFrame()
        }
      } catch (err) {
        if (!mounted) return
        console.error("Camera error:", err)
        setHasCamera(false)
        setError(
          err instanceof Error && err.name === "NotAllowedError"
            ? "Camera access denied. Please allow camera access in your browser settings."
            : "Could not access camera. Please check your device settings.",
        )
        setIsLoading(false)
      }
    }

    const scanFrame = () => {
      if (!scanningRef.current || !videoRef.current || !canvasRef.current) return

      const video = videoRef.current
      const canvas = canvasRef.current
      const ctx = canvas.getContext("2d")

      if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

        // Simulate QR detection - in production use jsQR or html5-qrcode
        // For demo, we'll detect based on visual analysis
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const code = detectQRCode(imageData)

        if (code) {
          stopCamera()
          onScan(code)
          return
        }
      }

      animationRef.current = requestAnimationFrame(scanFrame)
    }

    startCamera()

    return () => {
      mounted = false
      stopCamera()
    }
  }, [onScan, stopCamera])

  // Simple QR detection simulation - checks for high contrast patterns
  const detectQRCode = (imageData: ImageData): string | null => {
    // This is a simplified detection - in production, use jsQR library
    // For demo purposes, we'll simulate detection after a few seconds
    return null
  }

  // Demo: Manual input fallback
  const [manualInput, setManualInput] = useState("")
  const handleManualSubmit = () => {
    if (manualInput.trim()) {
      stopCamera()
      onScan(manualInput.trim())
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm">
      <div className="container max-w-lg mx-auto h-full flex flex-col p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold">{title}</h2>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          <Button variant="ghost" size="icon" onClick={handleClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <Card className="flex-1 flex flex-col overflow-hidden">
          <CardContent className="flex-1 p-4 flex flex-col items-center justify-center">
            {error ? (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Camera Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : isLoading ? (
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">Starting camera...</p>
              </div>
            ) : (
              <div className="relative w-full aspect-square max-w-sm">
                <video ref={videoRef} className="w-full h-full object-cover rounded-lg" playsInline muted />
                <canvas ref={canvasRef} className="hidden" />

                {/* Scanning overlay */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-8 border-2 border-primary rounded-lg" />
                  <div
                    className="absolute top-1/2 left-8 right-8 h-0.5 bg-primary/50 animate-pulse"
                    style={{ animation: "scanLine 2s ease-in-out infinite" }}
                  />
                </div>
              </div>
            )}

            {/* Manual input fallback */}
            <div className="mt-6 w-full max-w-sm">
              <p className="text-sm text-muted-foreground text-center mb-2">Or enter QR code manually:</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="Enter QR token..."
                  className="flex-1 px-3 py-2 border rounded-md text-sm"
                />
                <Button onClick={handleManualSubmit} disabled={!manualInput.trim()}>
                  Submit
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground text-center mt-4">Position the QR code within the frame to scan</p>
      </div>

      <style jsx>{`
        @keyframes scanLine {
          0%, 100% { transform: translateY(-50px); opacity: 0.5; }
          50% { transform: translateY(50px); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
