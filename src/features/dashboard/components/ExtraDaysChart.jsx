import { styled } from '@mui/material/styles'
import { useState } from 'react'
import { tokens } from '../../../theme'
import { employeeName, formatIsoDate } from '../../attendance/format'

const Wrap = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  width: '100%',
  flex: 1,
  minHeight: 0,
})

const ChartBox = styled('div')({
  position: 'relative',
  width: '100%',
  flex: 1,
  minHeight: 0,
})

const HoverDetail = styled('p')({
  margin: 0,
  minHeight: 28,
  color: tokens.textSecondary,
  fontSize: 11,
  lineHeight: 1.35,
  '& strong': {
    color: tokens.text,
    fontWeight: 650,
  },
})

function shortDate(date) {
  if (!date || date.length !== 10) return date ?? ''
  const [year, month, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(year, month - 1, day))
}

function niceMax(values) {
  const max = Math.max(0, ...values)
  if (max <= 1) return 1
  if (max <= 4) return max
  return Math.ceil(max / 2) * 2
}

function namesFor(point) {
  return (point?.employees ?? []).map((employee) => employeeName(employee)).filter(Boolean)
}

export default function ExtraDaysChart({ series = [], onSelect }) {
  const [active, setActive] = useState(null)
  const width = 480
  const height = 96
  const pad = { top: 14, right: 8, bottom: 20, left: 28 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const points = series.filter((point) => point?.date)
  const max = niceMax(points.map((point) => point.count || 0))
  const slot = points.length > 0 ? innerW / points.length : innerW
  const barWidth = Math.max(6, Math.min(28, slot * 0.56))
  const showValueLabels = points.length > 0 && points.length <= 10
  const yTicks = max <= 2 ? [0, max] : [0, Math.round(max / 2), max]
  const activePoint = active ? points.find((point) => point.date === active) : null
  const activeNames = namesFor(activePoint)

  return (
    <Wrap onMouseLeave={() => setActive(null)}>
      <ChartBox>
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" role="img" aria-label="Extra days by date">
          <rect x="0" y="0" width={width} height={height} fill="transparent" />
          {yTicks.map((tick) => {
            const y = pad.top + innerH - (max > 0 ? (tick / max) * innerH : 0)
            return (
              <g key={`y-${tick}`}>
                <line x1={pad.left} x2={pad.left + innerW} y1={y} y2={y} stroke={tokens.line} strokeWidth="1" />
                <text x={pad.left - 6} y={y + 3} textAnchor="end" fill={tokens.textMuted} fontSize="10">
                  {tick}
                </text>
              </g>
            )
          })}
          {points.map((point, index) => {
            const count = point.count || 0
            const barH = max > 0 ? (count / max) * innerH : 0
            const x = pad.left + slot * index + (slot - barWidth) / 2
            const y = pad.top + innerH - barH
            const isActive = active === point.date
            const names = namesFor(point).join(', ')
            return (
              <g key={point.date}>
                {showValueLabels ? (
                  <text
                    x={x + barWidth / 2}
                    y={Math.max(11, y - 3)}
                    textAnchor="middle"
                    fill={isActive ? tokens.brandForeground : tokens.textSecondary}
                    fontSize="10"
                    fontWeight="650"
                  >
                    {count}
                  </text>
                ) : null}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barH, count > 0 ? 2 : 0)}
                  rx="3"
                  fill={tokens.brandForeground}
                  opacity={isActive || !active ? 1 : 0.45}
                />
                <rect
                  x={pad.left + slot * index}
                  y={pad.top}
                  width={slot}
                  height={innerH}
                  fill="transparent"
                  tabIndex={0}
                  role="button"
                  aria-label={`${formatIsoDate(point.date)}: ${count} extra ${count === 1 ? 'day' : 'days'}${names ? `. ${names}` : ''}`}
                  onPointerEnter={() => setActive(point.date)}
                  onMouseEnter={() => setActive(point.date)}
                  onMouseOver={() => setActive(point.date)}
                  onFocus={() => setActive(point.date)}
                  onBlur={() => setActive(null)}
                  onClick={() => {
                    setActive(point.date)
                    onSelect?.(point)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      setActive(point.date)
                      onSelect?.(point)
                    }
                  }}
                  style={{ outline: 'none', cursor: 'pointer' }}
                >
                  <title>{`${formatIsoDate(point.date)}: ${count}${names ? ` · ${names}` : ''}`}</title>
                </rect>
              </g>
            )
          })}
          {points.map((point, index) => {
            const step = points.length > 8 ? Math.ceil(points.length / 6) : 1
            if (index % step !== 0 && index !== points.length - 1) return null
            const x = pad.left + slot * index + slot / 2
            return (
              <text key={`x-${point.date}`} x={x} y={height - 4} textAnchor="middle" fill={tokens.textMuted} fontSize="10">
                {shortDate(point.date)}
              </text>
            )
          })}
        </svg>
      </ChartBox>
      <HoverDetail aria-live="polite">
        {activePoint ? (
          <>
            <strong>
              {formatIsoDate(activePoint.date)} · {activePoint.count} extra {activePoint.count === 1 ? 'day' : 'days'}
            </strong>
            {activeNames.length ? ` · ${activeNames.join(', ')}` : ''}
          </>
        ) : (
          'Hover a date to see who worked.'
        )}
      </HoverDetail>
    </Wrap>
  )
}
