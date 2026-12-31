import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import DonutLargeOutlinedIcon from '@mui/icons-material/DonutLargeOutlined'
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined'
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined'
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined'
import LoginOutlinedIcon from '@mui/icons-material/LoginOutlined'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import MonitorHeartOutlinedIcon from '@mui/icons-material/MonitorHeartOutlined'
import MoreTimeOutlinedIcon from '@mui/icons-material/MoreTimeOutlined'
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined'
import { keyframes, styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
import Input from '../../../components/common/Input'
import Loader from '../../../components/common/Loader'
import Modal from '../../../components/common/Modal'
import Select from '../../../components/common/Select'
import StatCard from '../../../components/data-display/StatCard'
import DataTable, { useTableSort } from '../../../components/data-display/DataTable'
import { PAGE_SIZE } from '../../../config/pagination'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { attendanceLogDurationOptions, employeeName, formatIsoDate, todayInZone } from '../../attendance/format'
import {
  getDashboardCardEmployees,
  getDashboardInsightEmployees,
  getDashboardInsights,
  getDashboardSummary,
} from '../../attendance/services/attendanceApi'
import AttendanceBoard from '../components/AttendanceBoard'
import ExtraDaysChart from '../components/ExtraDaysChart'
import InsightChart from '../components/InsightChart'

const CARD_TONES = {
  total: 'default',
  present: 'positive',
  on_leave: 'warning',
  late: 'negative',
  wfh: 'default',
  unknown: 'warning',
  extra_days: 'positive',
  overtime: 'warning',
  late_sitting: 'negative',
}

const CARD_ICONS = {
  total: <GroupsOutlinedIcon />,
  present: <HowToRegOutlinedIcon />,
  on_leave: <EventBusyOutlinedIcon />,
  wfh: <HomeWorkOutlinedIcon />,
  unknown: <HelpOutlineOutlinedIcon />,
  overtime: <MoreTimeOutlinedIcon />,
  late: <LoginOutlinedIcon />,
  late_sitting: <LogoutOutlinedIcon />,
}

const MIX_COLORS = {
  present: tokens.brandForeground,
  wfh: '#32c4eb',
  on_leave: '#d97706',
  unknown: '#94a3b8',
}

function cardHint(card, thresholds) {
  if (card.hint) return card.hint
  if (card.key === 'total') return 'Active roster'
  if (card.key === 'overtime' && thresholds) {
    return `After ${thresholds.overtimeAfterHours}h at site`
  }
  if (card.key === 'late' && thresholds) {
    return `In after ${thresholds.lateAfter}`
  }
  if (card.key === 'late_sitting' && thresholds) {
    return `Out after ${thresholds.lateDepartureAfter}`
  }
  return null
}

function cardValue(card) {
  if (card.key === 'overtime') return formatDurationMinutes(card.minutes ?? 0)
  return card.count
}

function formatPercent(value) {
  if (value == null || Number.isNaN(value)) return '—'
  return `${Math.round(value * 10) / 10}%`
}

const INSIGHT_CARDS = [
  { metric: 'arrival', label: 'Usual arrival', valueKey: 'averageArrivalMinutes', seriesKey: 'averageArrivalMinutes', kind: 'time' },
  { metric: 'departure', label: 'Usual departure', valueKey: 'averageDepartureMinutes', seriesKey: 'averageDepartureMinutes', kind: 'time' },
  { metric: 'duration', label: 'Usual office duration', valueKey: 'averageDurationMinutes', seriesKey: 'averageDurationMinutes', kind: 'duration' },
]

function formatMinutesClock(total) {
  if (total == null || Number.isNaN(total)) return '—'
  const rounded = Math.round(total)
  const normalized = ((rounded % 1440) + 1440) % 1440
  const hour = Math.floor(normalized / 60)
  const minute = normalized % 60
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

function formatDurationMinutes(total) {
  if (total == null || Number.isNaN(total)) return '—'
  const rounded = Math.max(0, Math.round(total))
  const hour = Math.floor(rounded / 60)
  const minute = rounded % 60
  return `${hour}h ${String(minute).padStart(2, '0')}m`
}

function periodHint(from, to) {
  if (!from || !to) return ''
  if (from === to) return formatIsoDate(from)
  return `${formatIsoDate(from)} – ${formatIsoDate(to)}`
}

function dashboardDurationOptions(today) {
  const options = attendanceLogDurationOptions(today)
  const from = `${today.slice(0, 4)}-01-01`
  const thisYear = {
    value: 'this_year',
    label: `This year (${formatIsoDate(from)} – ${formatIsoDate(today)})`,
    from,
    to: today,
  }
  const customIndex = options.findIndex((option) => option.value === 'custom')
  if (customIndex < 0) return [...options, thisYear]
  return [...options.slice(0, customIndex), thisYear, ...options.slice(customIndex)]
}

function rangeParams(period, from, to, { allowToday = true } = {}) {
  if (period === 'custom' || (!allowToday && period === 'today')) {
    return { period: 'custom', from, to }
  }
  return { period }
}

function customReady(period, from, to) {
  return period !== 'custom' || Boolean(from && to && from <= to)
}

function groupExtraDays(items) {
  const byDate = new Map()
  for (const row of items) {
    if (!row?.date) continue
    const current = byDate.get(row.date) ?? { date: row.date, count: 0, people: 0, employees: [] }
    current.employees.push(row)
    current.count += 1
    current.people = new Set(current.employees.map((employee) => employee.id)).size
    byDate.set(row.date, current)
  }
  return [...byDate.values()].sort((left, right) => left.date.localeCompare(right.date))
}

const Page = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
})

const Section = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
})

const SectionHead = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  flexWrap: 'wrap',
  '& h2': { margin: 0, fontSize: 15, fontWeight: 650, lineHeight: 1.25 },
  '& p': { margin: '2px 0 0', color: tokens.textSecondary, fontSize: 12, lineHeight: 1.35 },
})

const FilterBlock = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  justifyContent: 'flex-end',
  gap: tokens.fieldGap,
  '& > *': { width: 150 },
  '& > *:first-of-type': { width: 300, minWidth: 280 },
  '@media (max-width: 640px)': {
    width: '100%',
    '& > *': { flex: '1 1 130px', width: 'auto', minWidth: 130 },
    '& > *:first-of-type': { flex: '1 1 100%', width: '100%', minWidth: 0 },
  },
})

const shimmer = keyframes({
  '0%': { backgroundPosition: '100% 0' },
  '100%': { backgroundPosition: '-100% 0' },
})

const OverviewGrid = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 8,
  alignItems: 'stretch',
  '@media (max-width: 560px)': {
    gridTemplateColumns: '1fr',
  },
})

const MetricGrid = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 8,
  alignItems: 'stretch',
  '@media (max-width: 640px)': {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  },
})

const SkeletonStack = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
})

const PanelGrid = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 8,
  alignItems: 'stretch',
  '@media (max-width: 1100px)': {
    gridTemplateColumns: '1fr',
  },
})

const GridCell = styled('div', {
  shouldForwardProp: (prop) => prop !== 'span' && prop !== 'spanTablet',
})(({ span = 1, spanTablet }) => ({
  gridColumn: `span ${span}`,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  '@media (max-width: 1100px)': {
    gridColumn: `span ${spanTablet ?? Math.min(span, 2)}`,
  },
  '@media (max-width: 560px)': {
    gridColumn: 'span 1',
  },
}))

const Panel = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  flex: 1,
  height: 204,
  minHeight: 204,
  maxHeight: 204,
  overflow: 'hidden',
  padding: '12px 14px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  boxShadow: tokens.shadowSm,
})

const PanelTitle = styled('div')({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: 8,
  '& h3': { margin: 0, fontSize: 13, fontWeight: 650 },
  '& span': { color: tokens.textMuted, fontSize: 11 },
})

const ExtraDaysTitle = styled('button')({
  margin: 0,
  padding: 0,
  border: 0,
  background: 'transparent',
  color: 'inherit',
  font: 'inherit',
  fontSize: 13,
  fontWeight: 650,
  cursor: 'pointer',
  textAlign: 'left',
})

const MixBar = styled('div')({
  display: 'flex',
  height: 12,
  borderRadius: 999,
  overflow: 'hidden',
  background: tokens.line,
})

const MixSeg = styled('div', {
  shouldForwardProp: (prop) => prop !== 'color' && prop !== 'flex',
})(({ color, flex }) => ({
  flex: flex > 0 ? flex : 0,
  background: color,
  minWidth: flex > 0 ? 2 : 0,
}))

const MixLegend = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '6px 12px',
  flex: 1,
  minHeight: 0,
  alignContent: 'start',
  overflow: 'auto',
})

const LegendItem = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  fontSize: 12,
  color: tokens.textSecondary,
})

const Dot = styled('span', {
  shouldForwardProp: (prop) => prop !== 'color',
})(({ color }) => ({
  width: 8,
  height: 8,
  borderRadius: '50%',
  background: color,
  flex: 'none',
}))

const InsightGrid = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 8,
  '@media (max-width: 1100px)': { gridTemplateColumns: '1fr' },
})

const SectionBody = styled('div', {
  shouldForwardProp: (prop) => prop !== 'dimmed',
})(({ dimmed }) => ({
  position: 'relative',
  transition: 'opacity 160ms ease',
  opacity: dimmed ? 0.55 : 1,
  pointerEvents: dimmed ? 'none' : 'auto',
}))

const SkeletonCard = styled('div')({
  boxSizing: 'border-box',
  width: '100%',
  minWidth: 0,
  minHeight: 92,
  height: '100%',
  padding: '12px 14px 10px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  boxShadow: tokens.shadowSm,
  display: 'flex',
  flexDirection: 'column',
})

const InsightSkeletonCard = styled('div')({
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  minHeight: 250,
  padding: '12px 14px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  boxShadow: tokens.shadowSm,
})

const SkeletonBar = styled('div', {
  shouldForwardProp: (prop) => prop !== 'width' && prop !== 'height' && prop !== 'radius' && prop !== 'mt',
})(({ width = '40%', height = 12, radius = 8, mt = 0 }) => ({
  width,
  height,
  marginTop: mt,
  borderRadius: radius,
  background: `linear-gradient(90deg, ${tokens.line} 0%, ${tokens.surfaceMuted} 45%, ${tokens.line} 100%)`,
  backgroundSize: '200% 100%',
  animation: `${shimmer} 1.2s ease-in-out infinite`,
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
}))

const InsightCard = styled('button')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  padding: '12px 14px',
  textAlign: 'left',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  boxShadow: tokens.shadowSm,
  cursor: 'pointer',
  font: 'inherit',
  color: 'inherit',
  transition: 'border-color 120ms ease, box-shadow 120ms ease',
  '&:hover': {
    borderColor: tokens.brandBright,
    boxShadow: tokens.shadowMd,
  },
  '&:focus-visible': {
    outline: `2px solid ${tokens.brand}`,
    outlineOffset: 2,
  },
})

const InsightLabel = styled('p')({
  margin: 0,
  color: tokens.textSecondary,
  fontSize: 12,
  fontWeight: 500,
})

const InsightValue = styled('p')({
  margin: 0,
  fontSize: 24,
  fontWeight: 650,
  letterSpacing: '-0.04em',
  lineHeight: 1.1,
})

const Status = styled('p')({
  margin: 0,
  color: tokens.textSecondary,
  fontSize: 12,
})

const FormError = styled('p')({
  margin: 0,
  color: tokens.redForeground,
  fontSize: 12,
})

const Name = styled('span')({
  color: tokens.text,
  fontWeight: 600,
})

const Muted = styled('span')({
  color: tokens.textSecondary,
})

const Pager = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 10,
  marginTop: 12,
  '& span': { color: tokens.textSecondary, fontSize: 13 },
})

function sameDrillDown(previousQuery, current) {
  const previous = previousQuery?.queryKey?.[3]
  if (!previous || !current) return false
  return (
    previous.card === current.card &&
    previous.metric === current.metric &&
    previous.period === current.period &&
    previous.from === current.from &&
    previous.to === current.to &&
    previous.sortBy === current.sortBy &&
    previous.sortDir === current.sortDir
  )
}

export default function DashboardPage() {
  const today = todayInZone()
  const durationOptions = useMemo(() => dashboardDurationOptions(today), [today])
  const defaultCard = durationOptions.find((option) => option.value === 'today') ?? durationOptions[0]
  const defaultInsight = durationOptions.find((option) => option.value === 'this_week') ?? durationOptions[0]

  const [cardPeriod, setCardPeriod] = useState(defaultCard.value)
  const [cardFrom, setCardFrom] = useState(defaultCard.from)
  const [cardTo, setCardTo] = useState(defaultCard.to)
  const [insightPeriod, setInsightPeriod] = useState(defaultInsight.value)
  const [insightFrom, setInsightFrom] = useState(defaultInsight.from)
  const [insightTo, setInsightTo] = useState(defaultInsight.to)
  const [cardDialog, setCardDialog] = useState(null)
  const [insightDialog, setInsightDialog] = useState(null)
  const [extraDayDialog, setExtraDayDialog] = useState(null)
  const [cardPage, setCardPage] = useState(1)
  const [insightPage, setInsightPage] = useState(1)
  const cardSort = useTableSort()
  const insightSort = useTableSort()

  const cardFilters = useMemo(() => rangeParams(cardPeriod, cardFrom, cardTo), [cardPeriod, cardFrom, cardTo])
  const insightFilters = useMemo(
    () => rangeParams(insightPeriod, insightFrom, insightTo, { allowToday: false }),
    [insightPeriod, insightFrom, insightTo],
  )
  const cardReady = customReady(cardPeriod, cardFrom, cardTo)
  const insightReady = customReady(insightPeriod === 'today' ? 'custom' : insightPeriod, insightFrom, insightTo)

  function changeCardDuration(next) {
    setCardPeriod(next)
    setCardPage(1)
    const preset = durationOptions.find((option) => option.value === next)
    if (!preset || next === 'custom') return
    setCardFrom(preset.from)
    setCardTo(preset.to)
  }

  function changeInsightDuration(next) {
    setInsightPeriod(next)
    setInsightPage(1)
    const preset = durationOptions.find((option) => option.value === next)
    if (!preset || next === 'custom') return
    setInsightFrom(preset.from)
    setInsightTo(preset.to)
  }

  const summaryQuery = useQuery({
    queryKey: queryKeys.attendanceDashboardSummary(cardFilters),
    queryFn: () => getDashboardSummary(cardFilters),
    enabled: cardReady,
  })

  const insightsQuery = useQuery({
    queryKey: queryKeys.attendanceDashboardInsights(insightFilters),
    queryFn: () => getDashboardInsights(insightFilters),
    enabled: insightReady,
  })

  const cardEmployeeFilters = {
    ...rangeParams(cardDialog?.period, cardDialog?.from, cardDialog?.to),
    card: cardDialog?.card,
    page: cardPage,
    pageSize: PAGE_SIZE,
    ...(cardSort.sortKey ? { sortBy: cardSort.sortKey, sortDir: cardSort.sortDirection } : {}),
  }
  const insightEmployeeFilters = {
    ...rangeParams(insightDialog?.period, insightDialog?.from, insightDialog?.to, { allowToday: false }),
    metric: insightDialog?.metric,
    page: insightPage,
    pageSize: PAGE_SIZE,
    ...(insightSort.sortKey ? { sortBy: insightSort.sortKey, sortDir: insightSort.sortDirection } : {}),
  }

  const cardEmployeesQuery = useQuery({
    queryKey: queryKeys.attendanceDashboardEmployees(cardEmployeeFilters),
    queryFn: () => {
      const range = rangeParams(cardDialog.period, cardDialog.from, cardDialog.to)
      return getDashboardCardEmployees({
        ...range,
        card: cardDialog.card,
        page: cardPage,
        pageSize: PAGE_SIZE,
        ...(cardSort.sortKey ? { sortBy: cardSort.sortKey, sortDir: cardSort.sortDirection } : {}),
      })
    },
    enabled: Boolean(cardDialog?.period && cardDialog?.card),
    placeholderData: (previousData, previousQuery) =>
      previousData && sameDrillDown(previousQuery, cardEmployeeFilters) ? previousData : undefined,
  })

  const insightEmployeesQuery = useQuery({
    queryKey: queryKeys.attendanceDashboardInsightEmployees(insightEmployeeFilters),
    queryFn: () => {
      const range = rangeParams(insightDialog.period, insightDialog.from, insightDialog.to, { allowToday: false })
      return getDashboardInsightEmployees({
        ...range,
        metric: insightDialog.metric,
        page: insightPage,
        pageSize: PAGE_SIZE,
        ...(insightSort.sortKey ? { sortBy: insightSort.sortKey, sortDir: insightSort.sortDirection } : {}),
      })
    },
    enabled: Boolean(insightDialog?.period && insightDialog?.metric),
    placeholderData: (previousData, previousQuery) =>
      previousData && sameDrillDown(previousQuery, insightEmployeeFilters) ? previousData : undefined,
  })

  const cards = (summaryQuery.data?.cards ?? []).filter(
    (card) => card.key !== 'marked' && card.key !== 'extra_days',
  )
  const extraDaysCard = (summaryQuery.data?.cards ?? []).find((card) => card.key === 'extra_days')
  const mix = summaryQuery.data?.mix ?? []
  const mixVisible = mix.filter((slice) => (slice.count || 0) > 0)
  const extraDays = summaryQuery.data?.extraDays
  const extraDaySeries = extraDays?.series?.length
    ? extraDays.series
    : groupExtraDays(extraDays?.items ?? [])
  // Extra days is weekend/holiday work — omit for a single weekday (e.g. Today).
  const showExtraDays = extraDays != null
  // Mix only beside Extra days (≥2 non-zero categories); avoid a lone full-width bar.
  const showMix = showExtraDays && mixVisible.length >= 2
  const insights = insightsQuery.data
  const summaryRefreshing = cardReady && summaryQuery.isFetching && Boolean(summaryQuery.data)
  const insightsRefreshing = insightReady && insightsQuery.isFetching && Boolean(insightsQuery.data)
  const rangeHint = periodHint(summaryQuery.data?.from, summaryQuery.data?.to)
  const mixTotal = mixVisible.reduce((sum, slice) => sum + (slice.count || 0), 0)
  const extraDayRows = extraDaySeries
    .filter((point) => !extraDayDialog?.date || point.date === extraDayDialog.date)
    .flatMap((point) =>
      (point.employees ?? []).map((employee) => ({
        ...employee,
        date: point.date,
      })),
    )

  const cardColumns = useMemo(() => {
    const columns = [
      {
        key: 'name',
        header: 'Employee',
        sortValue: (row) => employeeName(row),
        render: (row) => (
          <span>
            <Name>{employeeName(row)}</Name>
            <Muted> · {row.employeeId}</Muted>
          </span>
        ),
      },
      {
        key: 'date',
        header: 'Date',
        render: (row) => (row.date ? formatIsoDate(row.date) : '—'),
      },
      { key: 'designation', header: 'Designation', render: (row) => row.designation || '—' },
      { key: 'department', header: 'Department', sortValue: (row) => row.departmentName || '', render: (row) => row.departmentName || '—' },
      { key: 'detail', header: 'Status', render: (row) => row.detail || '—' },
    ]
    if (cardDialog?.card === 'total') {
      return columns.filter((column) => column.key !== 'date' && column.key !== 'detail')
    }
    return columns
  }, [cardDialog?.card])

  const insightColumns = useMemo(
    () => [
      {
        key: 'name',
        header: 'Employee',
        sortValue: (row) => employeeName(row),
        render: (row) => (
          <span>
            <Name>{employeeName(row)}</Name>
            <Muted> · {row.employeeId}</Muted>
          </span>
        ),
      },
      { key: 'designation', header: 'Designation', render: (row) => row.designation || '—' },
      { key: 'department', header: 'Department', sortValue: (row) => row.departmentName || '', render: (row) => row.departmentName || '—' },
      { key: 'value', header: 'Usual', sortValue: (row) => row.valueMinutes, render: (row) => row.valueLabel || '—' },
    ],
    [],
  )

  return (
    <Page>
      <Section aria-label="Attendance summary" aria-busy={cardReady && summaryQuery.isFetching ? true : undefined}>
        <SectionHead>
          <div>
            <h2 style={{ fontSize: '17px' }}>Attendance overview</h2>
            {summaryQuery.data?.thresholds ? (
              <p>
                Card thresholds follow attendance rules. Late arrivals and punctuality use check-in after{' '}
                <strong>{summaryQuery.data.thresholds.lateAfter}</strong>. Open sessions may show half day after{' '}
                <strong>{summaryQuery.data.thresholds.lateArrivalAfter}</strong> (not in these counts).
              </p>
            ) : null}
          </div>
          <FilterBlock>
            <Select
              id="dashboard-card-duration"
              compact
              aria-label="Duration"
              value={cardPeriod}
              onChange={changeCardDuration}
              options={durationOptions.map((option) => ({ value: option.value, label: option.label }))}
            />
            {cardPeriod === 'custom' ? (
              <>
                <Input
                  id="card-from"
                  label="From"
                  type="date"
                  compact
                  value={cardFrom}
                  max={cardTo || today}
                  onChange={(event) => {
                    setCardFrom(event.target.value)
                    setCardPage(1)
                  }}
                />
                <Input
                  id="card-to"
                  label="To"
                  type="date"
                  compact
                  value={cardTo}
                  min={cardFrom || undefined}
                  max={today}
                  onChange={(event) => {
                    setCardTo(event.target.value)
                    setCardPage(1)
                  }}
                />
              </>
            ) : null}
          </FilterBlock>
        </SectionHead>

        {!cardReady ? <Status>Choose a from and to date.</Status> : null}
        {summaryQuery.isError ? <FormError>{summaryQuery.error.message || 'Could not load attendance summary'}</FormError> : null}
        {cardReady && summaryQuery.isPending ? (
          <SkeletonStack aria-busy="true" aria-label="Loading attendance summary">
            <OverviewGrid>
              {Array.from({ length: 3 }, (_, index) => (
                <GridCell key={`kpi-skel-${index}`}>
                  <SkeletonCard>
                    <SkeletonBar width="42%" height={18} />
                    <SkeletonBar width="28%" height={26} mt={4} />
                    <SkeletonBar width="62%" height={17} mt={4} />
                  </SkeletonCard>
                </GridCell>
              ))}
            </OverviewGrid>
            <MetricGrid>
              {Array.from({ length: 8 }, (_, index) => (
                <SkeletonCard key={`card-skel-${index}`}>
                  <SkeletonBar width="50%" height={18} />
                  <SkeletonBar width="30%" height={26} mt={4} />
                  <SkeletonBar width="58%" height={17} mt={4} />
                </SkeletonCard>
              ))}
            </MetricGrid>
          </SkeletonStack>
        ) : null}

        {summaryQuery.data ? (
          <SectionBody dimmed={summaryRefreshing} aria-busy={summaryRefreshing || undefined} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <OverviewGrid>
              <GridCell>
                <StatCard
                  label="Coverage"
                  value={formatPercent(summaryQuery.data.coveragePercent)}
                  hint="Marked / expected slots"
                  tone="positive"
                  icon={<DonutLargeOutlinedIcon />}
                />
              </GridCell>
              <GridCell>
                <StatCard
                  label="Punctuality"
                  value={formatPercent(summaryQuery.data.punctualityPercent)}
                  hint={
                    summaryQuery.data.thresholds
                      ? `In by ${summaryQuery.data.thresholds.lateAfter}`
                      : 'On-time check-ins'
                  }
                  tone="default"
                  icon={<ScheduleOutlinedIcon />}
                />
              </GridCell>
              <GridCell>
                <StatCard
                  label="Attendance health"
                  value={formatPercent(summaryQuery.data.healthPercent)}
                  hint="Present + WFH / expected"
                  tone="positive"
                  icon={<MonitorHeartOutlinedIcon />}
                />
              </GridCell>
            </OverviewGrid>

            <MetricGrid>
              {cards.map((card) => (
                <StatCard
                  key={card.key}
                  label={card.label}
                  value={cardValue(card)}
                  hint={cardHint(card, summaryQuery.data?.thresholds)}
                  tone={CARD_TONES[card.key] ?? 'default'}
                  icon={CARD_ICONS[card.key] ?? <AccessTimeOutlinedIcon />}
                  onClick={() => {
                    setCardPage(1)
                    cardSort.onSortChange('', '')
                    setCardDialog({
                      period: cardPeriod,
                      card: card.key,
                      label: card.label,
                      from: cardFrom,
                      to: cardTo,
                    })
                  }}
                />
              ))}
            </MetricGrid>

            {showExtraDays || showMix ? (
              <PanelGrid>
                {showExtraDays ? (
                  <Panel>
                    <PanelTitle>
                      <ExtraDaysTitle
                        type="button"
                        onClick={() => extraDaySeries.length > 0 && setExtraDayDialog({ date: null })}
                        disabled={extraDaySeries.length === 0}
                      >
                        Extra days
                        {extraDaysCard != null ? <Muted> · {extraDaysCard.count}</Muted> : null}
                      </ExtraDaysTitle>
                      <span>{rangeHint || 'Selected period'}</span>
                    </PanelTitle>
                    {extraDaySeries.length === 0 ? (
                      <Status>No weekend or holiday work in this period.</Status>
                    ) : (
                      <ExtraDaysChart
                        series={extraDaySeries}
                        onSelect={(point) => setExtraDayDialog({ date: point.date })}
                      />
                    )}
                  </Panel>
                ) : null}

                {showMix ? (
                  <Panel>
                    <PanelTitle>
                      <h3>Attendance mix</h3>
                      <span>{rangeHint || 'Selected period'}</span>
                    </PanelTitle>
                    <MixBar aria-hidden="true">
                      {mixVisible.map((slice) => (
                        <MixSeg
                          key={slice.key}
                          color={MIX_COLORS[slice.key] || tokens.textMuted}
                          flex={mixTotal > 0 ? slice.count / mixTotal : 0}
                        />
                      ))}
                    </MixBar>
                    <MixLegend>
                      {mixVisible.map((slice) => (
                        <LegendItem key={slice.key}>
                          <Dot color={MIX_COLORS[slice.key] || tokens.textMuted} />
                          <span>
                            {slice.label} · {slice.count}
                            {slice.percent != null ? ` (${formatPercent(slice.percent)})` : ''}
                          </span>
                        </LegendItem>
                      ))}
                    </MixLegend>
                  </Panel>
                ) : null}
              </PanelGrid>
            ) : null}
          </SectionBody>
        ) : null}
      </Section>

      <Section aria-label="Key insights" aria-busy={insightReady && insightsQuery.isFetching ? true : undefined}>
        <SectionHead>
          <div>
            <h2 style={{ fontSize: '17px' }}>Key insights</h2>
          </div>
          <FilterBlock>
            <Select
              id="dashboard-insight-duration"
              compact
              aria-label="Duration"
              value={insightPeriod}
              onChange={changeInsightDuration}
              options={durationOptions.map((option) => ({ value: option.value, label: option.label }))}
            />
            {insightPeriod === 'custom' ? (
              <>
                <Input
                  id="insight-from"
                  label="From"
                  type="date"
                  compact
                  value={insightFrom}
                  max={insightTo || today}
                  onChange={(event) => {
                    setInsightFrom(event.target.value)
                    setInsightPage(1)
                  }}
                />
                <Input
                  id="insight-to"
                  label="To"
                  type="date"
                  compact
                  value={insightTo}
                  min={insightFrom || undefined}
                  max={today}
                  onChange={(event) => {
                    setInsightTo(event.target.value)
                    setInsightPage(1)
                  }}
                />
              </>
            ) : null}
          </FilterBlock>
        </SectionHead>

        {!insightReady ? <Status>Choose a from and to date.</Status> : null}
        {insightsQuery.isError ? <FormError>{insightsQuery.error.message || 'Could not load insights'}</FormError> : null}
        {insightReady && insightsQuery.isPending ? (
          <InsightGrid aria-busy="true" aria-label="Loading insights">
            {Array.from({ length: 3 }, (_, index) => (
              <InsightSkeletonCard key={index}>
                <SkeletonBar width="48%" height={18} />
                <SkeletonBar width="34%" height={26} />
                <SkeletonBar width="100%" height={168} radius={10} />
              </InsightSkeletonCard>
            ))}
          </InsightGrid>
        ) : null}

        {insightsQuery.data ? (
          <SectionBody dimmed={insightsRefreshing} aria-busy={insightsRefreshing || undefined}>
            <InsightGrid>
              {INSIGHT_CARDS.map((card) => {
                const raw = insights?.[card.valueKey]
                const value = card.kind === 'duration' ? formatDurationMinutes(raw) : formatMinutesClock(raw)
                return (
                  <InsightCard
                    key={card.metric}
                    type="button"
                    onClick={() => {
                      setInsightPage(1)
                      insightSort.onSortChange('', '')
                      setInsightDialog({
                        period: insightPeriod,
                        metric: card.metric,
                        label: card.label,
                        from: insightFrom,
                        to: insightTo,
                      })
                    }}
                  >
                    <InsightLabel>{card.label}</InsightLabel>
                    <InsightValue>{value}</InsightValue>
                    <InsightChart series={insights?.series ?? []} valueKey={card.seriesKey} kind={card.kind} />
                  </InsightCard>
                )
              })}
            </InsightGrid>
          </SectionBody>
        ) : null}
      </Section>

      <AttendanceBoard />

      <Modal
        open={Boolean(extraDayDialog)}
        title={
          extraDayDialog?.date
            ? `Extra days · ${formatIsoDate(extraDayDialog.date)}`
            : 'Extra days'
        }
        onClose={() => setExtraDayDialog(null)}
      >
        <DataTable
          columns={[
            {
              key: 'name',
              header: 'Employee',
              sortValue: (row) => employeeName(row),
              render: (row) => (
                <span>
                  <Name>{employeeName(row)}</Name>
                  <Muted> · {row.employeeId}</Muted>
                </span>
              ),
            },
            {
              key: 'date',
              header: 'Date',
              render: (row) => (row.date ? formatIsoDate(row.date) : '—'),
            },
            { key: 'designation', header: 'Designation', render: (row) => row.designation || '—' },
            {
              key: 'department',
              header: 'Department',
              sortValue: (row) => row.departmentName || '',
              render: (row) => row.departmentName || '—',
            },
            { key: 'detail', header: 'Status', render: (row) => row.detail || '—' },
          ]}
          rows={extraDayRows}
          getRowKey={(row) => `${row.id}:${row.date}`}
          emptyLabel="No extra days in this selection."
        />
      </Modal>

      <Modal
        open={Boolean(cardDialog)}
        title={cardDialog ? `${cardDialog.label}` : 'Attendance'}
        onClose={() => {
          setCardDialog(null)
          setCardPage(1)
          cardSort.onSortChange('', '')
        }}
      >
        {cardEmployeesQuery.isError ? (
          <FormError>{cardEmployeesQuery.error.message || 'Could not load marks'}</FormError>
        ) : null}
        {cardEmployeesQuery.isPending ? <Loader label="Loading marks" /> : null}
        {cardEmployeesQuery.data ? (
          <SectionBody dimmed={cardEmployeesQuery.isFetching}>
            <DataTable
              columns={cardColumns}
              rows={cardEmployeesQuery.data.items}
              getRowKey={(row) => (row.date ? `${row.id}:${row.date}` : row.id)}
              emptyLabel="No rows in this group."
              sortKey={cardSort.sortKey}
              sortDirection={cardSort.sortDirection}
              onSortChange={(key, direction) => {
                cardSort.onSortChange(key, direction)
                setCardPage(1)
              }}
            />
            {(cardEmployeesQuery.data.total ?? 0) > PAGE_SIZE ? (
              <Pager>
                <Button type="button" size="sm" variant="secondary" onClick={() => setCardPage((current) => current - 1)} disabled={cardPage <= 1}>
                  Previous
                </Button>
                <span>
                  Page {cardPage} of {Math.max(1, Math.ceil((cardEmployeesQuery.data.total ?? 0) / PAGE_SIZE))}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setCardPage((current) => current + 1)}
                  disabled={cardPage >= Math.max(1, Math.ceil((cardEmployeesQuery.data.total ?? 0) / PAGE_SIZE))}
                >
                  Next
                </Button>
              </Pager>
            ) : null}
          </SectionBody>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(insightDialog)}
        title={insightDialog ? insightDialog.label : 'Employees'}
        onClose={() => {
          setInsightDialog(null)
          setInsightPage(1)
          insightSort.onSortChange('', '')
        }}
      >
        {insightEmployeesQuery.isError ? (
          <FormError>{insightEmployeesQuery.error.message || 'Could not load employees'}</FormError>
        ) : null}
        {insightEmployeesQuery.isPending ? <Loader label="Loading employees" /> : null}
        {insightEmployeesQuery.data ? (
          <SectionBody dimmed={insightEmployeesQuery.isFetching}>
            <DataTable
              columns={insightColumns}
              rows={insightEmployeesQuery.data.items}
              getRowKey={(row) => row.id}
              emptyLabel="No employees with timed attendance in this period."
              sortKey={insightSort.sortKey}
              sortDirection={insightSort.sortDirection}
              onSortChange={(key, direction) => {
                insightSort.onSortChange(key, direction)
                setInsightPage(1)
              }}
            />
            {(insightEmployeesQuery.data.total ?? 0) > PAGE_SIZE ? (
              <Pager>
                <Button type="button" size="sm" variant="secondary" onClick={() => setInsightPage((current) => current - 1)} disabled={insightPage <= 1}>
                  Previous
                </Button>
                <span>
                  Page {insightPage} of {Math.max(1, Math.ceil((insightEmployeesQuery.data.total ?? 0) / PAGE_SIZE))}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setInsightPage((current) => current + 1)}
                  disabled={insightPage >= Math.max(1, Math.ceil((insightEmployeesQuery.data.total ?? 0) / PAGE_SIZE))}
                >
                  Next
                </Button>
              </Pager>
            ) : null}
          </SectionBody>
        ) : null}
      </Modal>
    </Page>
  )
}
