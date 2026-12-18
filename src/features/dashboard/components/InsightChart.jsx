import { styled } from '@mui/material/styles'
import { useId, useState } from 'react'
import { tokens } from '../../../theme'

const Wrap = styled('div')({
  position: 'relative',
  width: '100%',
  height: 168,
})

const Tip = styled('div')({
  position: 'absolute',
  zIndex: 2,
  pointerEvents: 'none',
  transform: 'translate(-50%, calc(-100% - 10px))',
  padding: '5px 8px',
  borderRadius: 8,
  background: tokens.tooltipBg,
  color: tokens.tooltipText,
  fontSize: 11,
  fontWeight: 650,
  lineHeight: 1.3,
  whiteSpace: 'nowrap',
  boxShadow: tokens.shadowSm,
  '& span': {
    display: 'block',
    fontWeight: 500,
    color: tokens.tooltipMuted,
  },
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

function formatDateLabel(date) {
  if (!date) return ''
  if (date.length === 10) {
    const [year, month, day] = date.split('-').map(Number)
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(year, month - 1, day))
  }
  return date
}

export default function InsightChart({ series = [], valueKey, kind = 'time' }) {
  const tipId = useId()
  const [active, setActive] = useState(null)
  const width = 480
  const height = 168
  const pad = { top: 22, right: 12, bottom: 28, left: 44 }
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
      return { ...point, x, y, label: formatAxis(point.value, kind) }
    })
    .filter(Boolean)

  const path = plotted.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ')
  const area =
    plotted.length > 1
      ? `${path} L${plotted[plotted.length - 1].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} L${plotted[0].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`
      : ''

  const yTicks = [min, (min + max) / 2, max]
  const showValueLabels = plotted.length > 0 && plotted.length <= 8
  const tipPoint = active ? plotted.find((point) => point.date === active) : null
  const tipLeft = tipPoint ? `${(tipPoint.x / width) * 100}%` : '0%'
  const tipTop = tipPoint ? `${(tipPoint.y / height) * 100}%` : '0%'

  return (
    <Wrap
      onMouseLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
    >
      {tipPoint ? (
        <Tip id={tipId} style={{ left: tipLeft, top: tipTop }} role="tooltip">
          <span>{formatDateLabel(tipPoint.date)}</span>
          {tipPoint.label}
        </Tip>
      ) : null}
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
        {path ? <path d={path} fill="none" stroke={tokens.brandForeground} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /> : null}
        {plotted.map((point) => {
          const isActive = active === point.date
          return (
            <g key={point.date}>
              {showValueLabels ? (
                <text
                  x={point.x}
                  y={point.y - 10}
                  textAnchor="middle"
                  fill={isActive ? tokens.brandForeground : tokens.textSecondary}
                  fontSize="10"
                  fontWeight="650"
                >
                  {point.label}
                </text>
              ) : null}
              <circle
                cx={point.x}
                cy={point.y}
                r={isActive ? 5 : 3.5}
                fill={tokens.brandForeground}
                stroke={tokens.surface}
                strokeWidth={isActive ? 2 : 0}
              />
              <circle
                cx={point.x}
                cy={point.y}
                r="12"
                fill="transparent"
                onMouseEnter={() => setActive(point.date)}
                aria-describedby={isActive ? tipId : undefined}
              >
                <title>{`${formatDateLabel(point.date)}: ${point.label}`}</title>
              </circle>
            </g>
          )
        })}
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
            No check-in times in this period
          </text>
        ) : null}
      </svg>
    </Wrap>
  )
}
