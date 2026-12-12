interface QRCodeProps {
  size?: number
  className?: string
  seed?: number
}

/** Decorative QR-like pattern for frontend mockups */
export function QRCode({ size = 160, className = '', seed = 7 }: QRCodeProps) {
  const cells = 25
  const cell = size / cells
  const modules: boolean[][] = []

  const rand = (n: number) => {
    const x = Math.sin(n * seed * 12.9898) * 43758.5453
    return x - Math.floor(x)
  }

  for (let y = 0; y < cells; y++) {
    modules[y] = []
    for (let x = 0; x < cells; x++) {
      const inFinder =
        (x < 7 && y < 7) ||
        (x > cells - 8 && y < 7) ||
        (x < 7 && y > cells - 8)

      if (inFinder) {
        const lx = x < 7 ? x : x > cells - 8 ? x - (cells - 7) : x
        const ly = y < 7 ? y : y > cells - 8 ? y - (cells - 7) : y
        const edge = lx === 0 || ly === 0 || lx === 6 || ly === 6
        const center = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4
        modules[y][x] = edge || center
      } else if (x === 0 || y === 0 || x === cells - 1 || y === cells - 1) {
        modules[y][x] = rand(x * 31 + y) > 0.45
      } else {
        modules[y][x] = rand(x * 17 + y * 41) > 0.48
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      aria-label="QR code"
    >
      <rect width={size} height={size} fill="white" />
      {modules.map((row, y) =>
        row.map((on, x) =>
          on ? (
            <rect
              key={`${x}-${y}`}
              x={x * cell}
              y={y * cell}
              width={cell}
              height={cell}
              fill="#111"
            />
          ) : null,
        ),
      )}
    </svg>
  )
}
