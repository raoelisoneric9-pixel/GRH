"use client"

import { useEffect, useRef, useState } from "react"
import { Download, RefreshCw, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner"

interface QRCodeGeneratorProps {
  value: string
  employeeName?: string
  employeeIM?: string
  size?: number
  showDownload?: boolean
  showRegenerate?: boolean
  isAdmin?: boolean
  onRegenerate?: () => void
}

export function QRCodeGenerator({
  value,
  employeeName,
  employeeIM,
  size = 200,
  showDownload = true,
  showRegenerate = false,
  isAdmin = false,
  onRegenerate,
}: QRCodeGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)

  useEffect(() => {
    generateQRCode()
  }, [value, size])

  const generateQRCode = async () => {
    if (!canvasRef.current || !value) return

    setIsGenerating(true)
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size with padding for label
    const padding = 40
    const labelHeight = employeeName ? 60 : 0
    canvas.width = size + padding * 2
    canvas.height = size + padding * 2 + labelHeight

    // White background
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Generate QR code pattern using a simple algorithm
    const qrSize = size
    const moduleCount = 25
    const moduleSize = qrSize / moduleCount

    // Create QR-like pattern from the value hash
    const hash = hashString(value)
    const pattern = generatePattern(hash, moduleCount)

    // Draw QR modules
    ctx.fillStyle = "#000000"
    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        if (pattern[row][col]) {
          ctx.fillRect(padding + col * moduleSize, padding + row * moduleSize, moduleSize - 0.5, moduleSize - 0.5)
        }
      }
    }

    // Draw finder patterns (the three big squares in corners)
    drawFinderPattern(ctx, padding, padding, moduleSize)
    drawFinderPattern(ctx, padding + (moduleCount - 7) * moduleSize, padding, moduleSize)
    drawFinderPattern(ctx, padding, padding + (moduleCount - 7) * moduleSize, moduleSize)

    // Draw employee name and IM below QR code
    if (employeeName) {
      ctx.fillStyle = "#000000"
      ctx.font = "bold 14px system-ui, sans-serif"
      ctx.textAlign = "center"
      ctx.fillText(employeeName, canvas.width / 2, size + padding * 2 + 20)

      if (employeeIM) {
        ctx.font = "12px monospace"
        ctx.fillStyle = "#666666"
        ctx.fillText(`IM: ${employeeIM}`, canvas.width / 2, size + padding * 2 + 40)
      }
    }

    setQrDataUrl(canvas.toDataURL("image/png"))
    setIsGenerating(false)
  }

  const hashString = (str: string): number => {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash
    }
    return Math.abs(hash)
  }

  const generatePattern = (seed: number, size: number): boolean[][] => {
    const pattern: boolean[][] = []
    let current = seed

    for (let i = 0; i < size; i++) {
      pattern[i] = []
      for (let j = 0; j < size; j++) {
        // Skip finder pattern areas
        if ((i < 8 && j < 8) || (i < 8 && j >= size - 8) || (i >= size - 8 && j < 8)) {
          pattern[i][j] = false
          continue
        }

        current = (current * 1103515245 + 12345) & 0x7fffffff
        pattern[i][j] = current % 3 !== 0
      }
    }
    return pattern
  }

  const drawFinderPattern = (ctx: CanvasRenderingContext2D, x: number, y: number, moduleSize: number) => {
    const finderSize = 7 * moduleSize

    // Outer black square
    ctx.fillStyle = "#000000"
    ctx.fillRect(x, y, finderSize, finderSize)

    // White square
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(x + moduleSize, y + moduleSize, 5 * moduleSize, 5 * moduleSize)

    // Inner black square
    ctx.fillStyle = "#000000"
    ctx.fillRect(x + 2 * moduleSize, y + 2 * moduleSize, 3 * moduleSize, 3 * moduleSize)
  }

  const handleDownload = () => {
    if (!qrDataUrl) return

    const link = document.createElement("a")
    link.download = `qr-badge-${employeeIM || "employee"}.png`
    link.href = qrDataUrl
    link.click()
    toast.success("QR Badge downloaded", {
      description: "The QR code has been saved as a PNG image.",
    })
  }

  const handleRegenerate = () => {
    if (onRegenerate) {
      onRegenerate()
      toast.success("QR Token regenerated", {
        description: "A new QR code token has been generated.",
      })
    }
  }

  if (!value) {
    return (
      <Card className="w-fit">
        <CardContent className="p-6 text-center">
          <div
            className="border-2 border-dashed rounded-lg flex items-center justify-center bg-muted/30"
            style={{ width: size, height: size }}
          >
            <span className="text-muted-foreground text-sm">No QR Token</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="rounded-lg border shadow-sm bg-white"
          style={{ display: isGenerating ? "none" : "block" }}
        />
        {isGenerating && (
          <div
            className="flex items-center justify-center border rounded-lg bg-muted/30"
            style={{ width: size + 80, height: size + 80 }}
          >
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>

      <div className="flex gap-2">
        {showDownload && (
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download QR Badge
          </Button>
        )}
        {showRegenerate && isAdmin && (
          <Button variant="outline" size="sm" onClick={handleRegenerate}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Regenerate Token
          </Button>
        )}
      </div>
    </div>
  )
}
