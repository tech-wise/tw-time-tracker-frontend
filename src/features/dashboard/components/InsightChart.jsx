import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

const Wrap = styled('div')({
  width: '100%',
  height: 160,
})

function niceDomain(values) {
  const finite = values.filter((value) => typeof value === 'number' && Number.isFinite(value))
  if (finite.length === 0) return { min: 0, max: 1 }
  let min = Math.min(...finite)
  let max = Math.max(...finite)
  if (min === max) {
    min = Math.max(0, min - 30)
    max = max + 30
  }
  const pad = (max - min) * 0.12
  return { min: min - pad, max: max + pad }
}

function formatAxis(minutes, kind) {
  if (minutes == null || Number.isNaN(minutes)) return ''
  const rounded = Math.round(minutes)
  if (kind === 'duration') {
    const hour = Math.floor(Math.max(0, rounded) / 60)
    const minute = Math.max(0, rounded) % 60
    return `${hour}h${minute ? ` ${String(minute).padStart(2, '0')}m` : ''}`
  }
  const normalized = ((rounded % 1440) + 1440) % 1440
  const hour = Math.floor(normalized / 60)
  const minute = normalized % 60
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

export default function InsightChart({ series = [], valueKey, kind = 'time' }) {
  const width = 480
  const height = 160
  const pad = { top: 12, right: 12, bottom: 28, left: 44 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const points = series.map((row) => ({
    date: row.date,
    value: row[valueKey],
  }))
  const { min, max } = niceDomain(points.map((point) => point.value))
  const span = max - min || 1
  const plotted = points
    .map((point, index) => {
      if (point.value == null || Number.isNaN(point.value)) return null
      const x = pad.left + (points.length <= 1 ? innerW / 2 : (index / (points.length - 1)) * innerW)
      const y = pad.top + innerH - ((point.value - min) / span) * innerH
      return { ...point, x, y }
    })
    .filter(Boolean)

  const path = plotted.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ')
  const area =
    plotted.length > 1
      ? `${path} L${plotted[plotted.length - 1].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} L${plotted[0].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`
      : ''

  const yTicks = [min, (min + max) / 2, max]

  return (
    <Wrap>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" role="img" aria-label="Insight chart">
        <rect x="0" y="0" width={width} height={height} fill="transparent" />
        {yTicks.map((tick) => {
          const y = pad.top + innerH - ((tick - min) / span) * innerH
          return (
            <g key={`y-${tick}`}>
              <line x1={pad.left} x2={pad.left + innerW} y1={y} y2={y} stroke={tokens.line} strokeWidth="1" />
              <text x={pad.left - 8} y={y + 3} textAnchor="end" fill={tokens.textMuted} fontSize="10">
                {formatAxis(tick, kind)}
              </text>
            </g>
          )
        })}
        {area ? <path d={area} fill="rgba(20, 96, 172, 0.10)" /> : null}
        {path ? <path d={path} fill="none" stroke={tokens.brand} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /> : null}
        {plotted.map((point) => (
          <circle key={point.date} cx={point.x} cy={point.y} r="3.5" fill={tokens.brand} />
        ))}
        {points.map((point, index) => {
          const step = points.length > 12 ? Math.ceil(points.length / 6) : 1
          if (index % step !== 0 && index !== points.length - 1) return null
          const x = pad.left + (points.length <= 1 ? innerW / 2 : (index / (points.length - 1)) * innerW)
          const label = point.date?.length === 10 ? point.date.slice(5) : (point.date ?? '')
          return (
            <text key={`x-${point.date ?? index}`} x={x} y={height - 8} textAnchor="middle" fill={tokens.textMuted} fontSize="10">
              {label}
            </text>
          )
        })}
        {plotted.length === 0 ? (
          <text x={width / 2} y={height / 2} textAnchor="middle" fill={tokens.textMuted} fontSize="12">
            No timed attendance yet
          </text>
        ) : null}
      </svg>
    </Wrap>
  )
}
