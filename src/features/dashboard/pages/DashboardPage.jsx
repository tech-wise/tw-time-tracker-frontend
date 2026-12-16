import { styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import Input from '../../../components/common/Input'
import Modal from '../../../components/common/Modal'
import StatCard from '../../../components/data-display/StatCard'
import DataTable from '../../../components/data-display/DataTable'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { employeeName, formatIsoDate, todayInZone } from '../../attendance/format'
import {
  getDashboardCardEmployees,
  getDashboardInsightEmployees,
  getDashboardInsights,
  getDashboardSummary,
} from '../../attendance/services/attendanceApi'
import AttendanceBoard from '../components/AttendanceBoard'
import InsightChart from '../components/InsightChart'

const CARD_PERIODS = [
  { id: 'today', label: 'Today' },
  { id: 'this_week', label: 'This week' },
  { id: 'last_week', label: 'Last week' },
  { id: 'this_month', label: 'This month' },
  { id: 'last_month', label: 'Last month' },
  { id: 'this_year', label: 'This year' },
  { id: 'custom', label: 'Custom' },
]

const INSIGHT_PERIODS = [
  { id: 'this_week', label: 'This week' },
  { id: 'last_week', label: 'Last week' },
  { id: 'this_month', label: 'This month' },
  { id: 'last_month', label: 'Last month' },
  { id: 'this_year', label: 'This year' },
  { id: 'custom', label: 'Custom' },
]

const CARD_TONES = {
  total: 'default',
  present: 'positive',
  on_leave: 'warning',
  late: 'negative',
  wfh: 'default',
  unknown: 'warning',
}

const INSIGHT_CARDS = [
  { metric: 'arrival', label: 'Average arrival', valueKey: 'averageArrivalMinutes', seriesKey: 'averageArrivalMinutes', kind: 'time' },
  { metric: 'departure', label: 'Average departure', valueKey: 'averageDepartureMinutes', seriesKey: 'averageDepartureMinutes', kind: 'time' },
  { metric: 'duration', label: 'Average office duration', valueKey: 'averageDurationMinutes', seriesKey: 'averageDurationMinutes', kind: 'duration' },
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

function rangeParams(period, from, to) {
  if (period !== 'custom') return { period }
  return { period, from, to }
}

function customReady(period, from, to) {
  return period !== 'custom' || Boolean(from && to && from <= to)
}

const Page = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 18,
})

const Section = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
})

const SectionHead = styled('div')({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 12,
  flexWrap: 'wrap',
  '& h2': { margin: 0, fontSize: 16, fontWeight: 650 },
  '& p': { margin: '4px 0 0', color: tokens.textSecondary, fontSize: 13 },
})

const FilterBlock = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: 8,
})

const Filters = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  justifyContent: 'flex-end',
})

const CustomRange = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  justifyContent: 'flex-end',
  '& > *': { width: 150 },
})

const FilterButton = styled('button', {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
  border: `1px solid ${active ? tokens.brand : tokens.border}`,
  background: active ? tokens.brandSoft : '#fff',
  color: active ? tokens.brand : tokens.text,
  borderRadius: 999,
  padding: '6px 12px',
  font: 'inherit',
  fontSize: 13,
  fontWeight: 650,
  cursor: 'pointer',
}))

const Stats = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 14,
  '@media (max-width: 1100px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  '@media (max-width: 640px)': { gridTemplateColumns: '1fr' },
})

const InsightGrid = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 14,
  '@media (max-width: 1100px)': { gridTemplateColumns: '1fr' },
})

const InsightCard = styled('button')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  padding: '16px 18px 14px',
  textAlign: 'left',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 16,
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
  fontSize: 13,
  fontWeight: 500,
})

const InsightValue = styled('p')({
  margin: 0,
  fontSize: 28,
  fontWeight: 650,
  letterSpacing: '-0.04em',
  lineHeight: 1.1,
})

const Status = styled('p')({
  margin: 0,
  color: tokens.textSecondary,
  fontSize: 13,
})

const FormError = styled('p')({
  margin: 0,
  color: tokens.red,
  fontSize: 13,
})

const Name = styled('span')({
  color: tokens.text,
  fontWeight: 600,
})

const Muted = styled('span')({
  color: tokens.textSecondary,
})

export default function DashboardPage() {
  const today = todayInZone()
  const [cardPeriod, setCardPeriod] = useState('today')
  const [cardFrom, setCardFrom] = useState(today)
  const [cardTo, setCardTo] = useState(today)
  const [insightPeriod, setInsightPeriod] = useState('this_week')
  const [insightFrom, setInsightFrom] = useState(today)
  const [insightTo, setInsightTo] = useState(today)
  const [cardDialog, setCardDialog] = useState(null)
  const [insightDialog, setInsightDialog] = useState(null)

  const cardFilters = useMemo(() => rangeParams(cardPeriod, cardFrom, cardTo), [cardPeriod, cardFrom, cardTo])
  const insightFilters = useMemo(
    () => rangeParams(insightPeriod, insightFrom, insightTo),
    [insightPeriod, insightFrom, insightTo],
  )
  const cardReady = customReady(cardPeriod, cardFrom, cardTo)
  const insightReady = customReady(insightPeriod, insightFrom, insightTo)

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

  const cardEmployeesQuery = useQuery({
    queryKey: queryKeys.attendanceDashboardEmployees({
      ...rangeParams(cardDialog?.period, cardDialog?.from, cardDialog?.to),
      card: cardDialog?.card,
    }),
    queryFn: () =>
      getDashboardCardEmployees({
        period: cardDialog.period,
        card: cardDialog.card,
        from: cardDialog.from,
        to: cardDialog.to,
      }),
    enabled: Boolean(cardDialog?.period && cardDialog?.card),
  })

  const insightEmployeesQuery = useQuery({
    queryKey: queryKeys.attendanceDashboardInsightEmployees({
      ...rangeParams(insightDialog?.period, insightDialog?.from, insightDialog?.to),
      metric: insightDialog?.metric,
    }),
    queryFn: () =>
      getDashboardInsightEmployees({
        period: insightDialog.period,
        metric: insightDialog.metric,
        from: insightDialog.from,
        to: insightDialog.to,
      }),
    enabled: Boolean(insightDialog?.period && insightDialog?.metric),
  })

  const allCards = summaryQuery.data?.cards ?? []
  const totalEmployees = allCards.find((card) => card.key === 'total')?.count ?? 0
  const cards = allCards.filter((card) => card.key !== 'total')
  const insights = insightsQuery.data
  const rangeHint = periodHint(summaryQuery.data?.from, summaryQuery.data?.to)
  const insightHint = periodHint(insights?.from, insights?.to)
  const totalFooter =
    totalEmployees === 1 ? 'of 1 employee' : `of ${totalEmployees} employees`

  const cardColumns = useMemo(
    () => [
      {
        key: 'name',
        header: 'Employee',
        render: (row) => (
          <span>
            <Name>{employeeName(row)}</Name>
            <Muted> · {row.employeeId}</Muted>
          </span>
        ),
      },
      { key: 'designation', header: 'Designation', render: (row) => row.designation || '—' },
      { key: 'department', header: 'Department', render: (row) => row.departmentName || '—' },
      { key: 'detail', header: 'Detail', render: (row) => row.detail || '—' },
    ],
    [],
  )

  const insightColumns = useMemo(
    () => [
      {
        key: 'name',
        header: 'Employee',
        render: (row) => (
          <span>
            <Name>{employeeName(row)}</Name>
            <Muted> · {row.employeeId}</Muted>
          </span>
        ),
      },
      { key: 'designation', header: 'Designation', render: (row) => row.designation || '—' },
      { key: 'department', header: 'Department', render: (row) => row.departmentName || '—' },
      { key: 'value', header: 'Average', render: (row) => row.valueLabel || '—' },
    ],
    [],
  )

  return (
    <Page>
      <Section aria-label="Attendance summary">
        <SectionHead>
          <div>
            <h2>Attendance overview</h2>
            <p>{rangeHint || 'Live counts for the selected period.'}</p>
          </div>
          <FilterBlock>
            <Filters>
              {CARD_PERIODS.map((option) => (
                <FilterButton
                  key={option.id}
                  type="button"
                  active={cardPeriod === option.id}
                  onClick={() => setCardPeriod(option.id)}
                >
                  {option.label}
                </FilterButton>
              ))}
            </Filters>
            {cardPeriod === 'custom' ? (
              <CustomRange>
                <Input
                  id="card-from"
                  label="From"
                  type="date"
                  value={cardFrom}
                  max={cardTo || today}
                  onChange={(event) => setCardFrom(event.target.value)}
                />
                <Input
                  id="card-to"
                  label="To"
                  type="date"
                  value={cardTo}
                  min={cardFrom || undefined}
                  max={today}
                  onChange={(event) => setCardTo(event.target.value)}
                />
              </CustomRange>
            ) : null}
          </FilterBlock>
        </SectionHead>

        {!cardReady ? <Status>Choose a from and to date.</Status> : null}
        {cardReady && summaryQuery.isPending ? <Status>Loading attendance summary.</Status> : null}
        {summaryQuery.isError ? <FormError>{summaryQuery.error.message || 'Could not load attendance summary'}</FormError> : null}

        {summaryQuery.isSuccess ? (
          <Stats>
            {cards.map((card) => (
              <StatCard
                key={card.key}
                label={card.label}
                value={card.count}
                hint={totalFooter}
                tone={CARD_TONES[card.key] ?? 'default'}
                onClick={() =>
                  setCardDialog({
                    period: cardPeriod,
                    card: card.key,
                    label: card.label,
                    from: cardPeriod === 'custom' ? cardFrom : undefined,
                    to: cardPeriod === 'custom' ? cardTo : undefined,
                  })
                }
              />
            ))}
          </Stats>
        ) : null}
      </Section>

      <Section aria-label="Key insights">
        <SectionHead>
          <div>
            <h2>Key insights</h2>
            <p>{insightHint || 'Average arrival, departure, and time in office.'}</p>
          </div>
          <FilterBlock>
            <Filters>
              {INSIGHT_PERIODS.map((option) => (
                <FilterButton
                  key={option.id}
                  type="button"
                  active={insightPeriod === option.id}
                  onClick={() => setInsightPeriod(option.id)}
                >
                  {option.label}
                </FilterButton>
              ))}
            </Filters>
            {insightPeriod === 'custom' ? (
              <CustomRange>
                <Input
                  id="insight-from"
                  label="From"
                  type="date"
                  value={insightFrom}
                  max={insightTo || today}
                  onChange={(event) => setInsightFrom(event.target.value)}
                />
                <Input
                  id="insight-to"
                  label="To"
                  type="date"
                  value={insightTo}
                  min={insightFrom || undefined}
                  max={today}
                  onChange={(event) => setInsightTo(event.target.value)}
                />
              </CustomRange>
            ) : null}
          </FilterBlock>
        </SectionHead>

        {!insightReady ? <Status>Choose a from and to date.</Status> : null}
        {insightReady && insightsQuery.isPending ? <Status>Loading insights.</Status> : null}
        {insightsQuery.isError ? <FormError>{insightsQuery.error.message || 'Could not load insights'}</FormError> : null}

        {insightsQuery.isSuccess ? (
          <InsightGrid>
            {INSIGHT_CARDS.map((card) => {
              const raw = insights?.[card.valueKey]
              const value = card.kind === 'duration' ? formatDurationMinutes(raw) : formatMinutesClock(raw)
              return (
                <InsightCard
                  key={card.metric}
                  type="button"
                  onClick={() =>
                    setInsightDialog({
                      period: insightPeriod,
                      metric: card.metric,
                      label: card.label,
                      from: insightPeriod === 'custom' ? insightFrom : undefined,
                      to: insightPeriod === 'custom' ? insightTo : undefined,
                    })
                  }
                >
                  <InsightLabel>{card.label}</InsightLabel>
                  <InsightValue>{value}</InsightValue>
                  <InsightChart series={insights?.series ?? []} valueKey={card.seriesKey} kind={card.kind} />
                </InsightCard>
              )
            })}
          </InsightGrid>
        ) : null}
      </Section>

      <AttendanceBoard />

      <Modal
        open={Boolean(cardDialog)}
        title={cardDialog ? `${cardDialog.label}` : 'Employees'}
        onClose={() => setCardDialog(null)}
      >
        {cardEmployeesQuery.isPending ? <Status>Loading employees.</Status> : null}
        {cardEmployeesQuery.isError ? (
          <FormError>{cardEmployeesQuery.error.message || 'Could not load employees'}</FormError>
        ) : null}
        {cardEmployeesQuery.isSuccess ? (
          <DataTable
            columns={cardColumns}
            rows={cardEmployeesQuery.data.items}
            getRowKey={(row) => row.id}
            emptyLabel="No employees in this group."
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(insightDialog)}
        title={insightDialog ? insightDialog.label : 'Employees'}
        onClose={() => setInsightDialog(null)}
      >
        {insightEmployeesQuery.isPending ? <Status>Loading employees.</Status> : null}
        {insightEmployeesQuery.isError ? (
          <FormError>{insightEmployeesQuery.error.message || 'Could not load employees'}</FormError>
        ) : null}
        {insightEmployeesQuery.isSuccess ? (
          <DataTable
            columns={insightColumns}
            rows={insightEmployeesQuery.data.items}
            getRowKey={(row) => row.id}
            emptyLabel="No employees with timed attendance in this period."
          />
        ) : null}
      </Modal>
    </Page>
  )
}
