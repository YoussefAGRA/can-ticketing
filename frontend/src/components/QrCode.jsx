import { useMemo } from 'react'
import QRCode from 'qrcode'

const QUIET_ZONE = 2 // marge blanche autour du code, en modules

// QR code calculé dans le navigateur (bibliothèque qrcode) et dessiné en SVG : net à l'écran comme à l'impression.
export function QrCode({ text, label, size = 132 }) {
  const { path, modules } = useMemo(() => {
    const qr = QRCode.create(text, { errorCorrectionLevel: 'M' })
    const n = qr.modules.size
    let d = ''
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        if (qr.modules.get(row, col)) d += `M${col} ${row}h1v1h-1z`
      }
    }
    return { path: d, modules: n }
  }, [text])

  const side = modules + QUIET_ZONE * 2
  return (
    <svg
      className="qr-code"
      role="img"
      aria-label={label}
      viewBox={`${-QUIET_ZONE} ${-QUIET_ZONE} ${side} ${side}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
    >
      <rect x={-QUIET_ZONE} y={-QUIET_ZONE} width={side} height={side} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  )
}
