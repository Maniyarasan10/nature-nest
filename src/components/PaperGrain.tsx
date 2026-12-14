const grainSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="paper-grain"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="4" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="220" height="220" filter="url(#paper-grain)"/></svg>`

const grainBackground = `url("data:image/svg+xml,${encodeURIComponent(grainSvg)}")`

export function PaperGrain() {
  return (
    <div
      aria-hidden="true"
      data-paper-grain
      className="pointer-events-none fixed inset-0 z-[200] opacity-[0.025] mix-blend-multiply"
      style={{
        backgroundImage: grainBackground,
        backgroundRepeat: 'repeat',
        backgroundSize: '220px 220px',
      }}
    />
  )
}
