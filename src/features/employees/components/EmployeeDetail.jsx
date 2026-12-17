import { styled } from '@mui/material/styles'
import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Button from '../../../components/common/Button'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import Select from '../../../components/common/Select'
import { ApiError } from '../../../services/api/api-client'
import { fetchBlobUrl } from '../../../services/api/blob'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import {
  AttendanceHistory,
  AttendanceMarkForm,
} from '../../attendance/components/AttendanceDayDialog'
import {
  attendanceLogDurationOptions,
  formatIsoDate,
  todayInZone,
} from '../../attendance/format'
import { listAttendanceStatuses, listEmployeeAttendance } from '../../attendance/services/attendanceApi'
import { useAuth } from '../../auth/hooks/useAuth'
import { hasPermission } from '../../auth/permissions'
import { employeeName, employmentStatuses, exceptionTypeLabel, exceptionTypes, statusLabel } from '../labels'
import {
  changeEmployeeStatus,
  createEmployeeException,
  deleteEmployeeException,
  fieldErrors,
  listEmployeeExceptions,
  listStatusHistory,
  // getSalaryRate,
  // setSalaryRate,
} from '../services/employeeApi'

const Stack = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 18,
})

const Head = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 14,
})

const HeadMain = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 14,
  minWidth: 0,
  flex: 1,
})

const EditIconButton = styled('button')({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: 36,
  height: 36,
  marginLeft: 'auto',
  border: 0,
  borderRadius: 10,
  background: 'transparent',
  padding: 0,
  lineHeight: 0,
  color: tokens.brand,
  cursor: 'pointer',
  '& svg': { display: 'block' },
  '&:hover': { background: tokens.brandSoft },
})

const Avatar = styled('img')({
  width: 56,
  height: 56,
  borderRadius: 16,
  objectFit: 'cover',
  background: tokens.brandSoft,
})

const Fallback = styled('span')({
  display: 'grid',
  placeItems: 'center',
  width: 56,
  height: 56,
  borderRadius: 16,
  background: tokens.brandSoft,
  color: tokens.brand,
  fontWeight: 700,
})

const Identity = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  '& strong': { color: tokens.text, fontSize: 16 },
  '& span': { color: tokens.textSecondary, fontSize: 13 },
})

const Tabs = styled('div')({
  display: 'flex',
  gap: 14,
  overflow: 'auto',
  borderBottom: `1px solid ${tokens.line}`,
})

const Tab = styled('button', {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  height: 34,
  padding: '0 2px',
  border: 0,
  borderBottom: '2px solid transparent',
  background: 'transparent',
  color: tokens.textMuted,
  whiteSpace: 'nowrap',
  font: 'inherit',
  fontSize: 13,
  cursor: 'pointer',
  ...(active
    ? {
        color: tokens.brand,
        fontWeight: 650,
        borderBottomColor: tokens.brand,
      }
    : {}),
}))

const Facts = styled('dl')({
  display: 'grid',
  gridTemplateColumns: '140px 1fr',
  gap: '8px 12px',
  margin: 0,
  '& dt': { color: tokens.textMuted, fontSize: 12 },
  '& dd': { margin: 0, color: tokens.text, fontSize: 13 },
})

const Section = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  '& h3': { margin: 0, fontSize: 14, fontWeight: 650 },
})

const Form = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.fieldGap,
})

const Days = styled('ul')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

const Day = styled('li')({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  padding: '10px 12px',
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  '& strong': { color: tokens.text, fontSize: 13 },
  '& span': { color: tokens.textSecondary, fontSize: 12 },
})

const ExceptionRow = styled('li')({
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  alignItems: 'center',
  gap: 12,
  padding: '12px 14px',
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  background: '#fff',
})

const ExceptionBody = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  minWidth: 0,
  '& strong': { color: tokens.text, fontSize: 13, fontWeight: 650 },
  '& span': { color: tokens.textSecondary, fontSize: 12, lineHeight: 1.4 },
})

const ExceptionMeta = styled('span')({
  display: 'block',
})

const ExceptionFormGrid = styled('div')({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: tokens.fieldGap,
  '@media (max-width: 560px)': { gridTemplateColumns: '1fr' },
})

const RangeFilters = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: tokens.fieldGap,
  alignItems: 'start',
})

const Status = styled('p')({
  margin: 0,
  color: tokens.textSecondary,
  fontSize: 13,
})

const ErrorText = styled('p')({
  margin: 0,
  color: tokens.red,
  fontSize: 13,
})

const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  flexWrap: 'wrap',
  gap: 10,
})

const MAX_RANGE_DAYS = 366

function inclusiveDays(from, to) {
  const start = Date.UTC(Number(from.slice(0, 4)), Number(from.slice(5, 7)) - 1, Number(from.slice(8, 10)))
  const end = Date.UTC(Number(to.slice(0, 4)), Number(to.slice(5, 7)) - 1, Number(to.slice(8, 10)))
  return Math.round((end - start) / 86400000) + 1
}

export default function EmployeeDetail({ employee, canManage, onEdit, onChanged }) {
  const { user } = useAuth()
  const canManageAttendance = hasPermission(user, 'attendance.manage')
  const canReadAttendance = hasPermission(user, 'attendance.read') || canManageAttendance
  const queryClient = useQueryClient()
  const today = todayInZone()
  const [tab, setTab] = useState('general')
  const [avatar, setAvatar] = useState(null)
  const [markDate, setMarkDate] = useState(today)
  const durationOptions = useMemo(() => attendanceLogDurationOptions(today), [today])
  const defaultDuration = durationOptions.find((option) => option.value === 'this_month') ?? durationOptions[0]
  const [historyDuration, setHistoryDuration] = useState(defaultDuration.value)
  const [historyFrom, setHistoryFrom] = useState(defaultDuration.from)
  const [historyTo, setHistoryTo] = useState(defaultDuration.to)

  const historyQuery = useQuery({
    queryKey: queryKeys.employeeStatusHistory(employee.id),
    queryFn: () => listStatusHistory(employee.id),
  })
  const exceptionsQuery = useQuery({
    queryKey: queryKeys.employeeExceptions(employee.id),
    queryFn: () => listEmployeeExceptions(employee.id),
  })
  const statusesQuery = useQuery({
    queryKey: queryKeys.attendanceStatuses,
    queryFn: listAttendanceStatuses,
    enabled: tab === 'attendance' && canReadAttendance,
  })

  const isCustomHistory = historyDuration === 'custom'
  const historyRangeReady = Boolean(historyFrom && historyTo)
  const historyRangeError =
    historyRangeReady && historyFrom > historyTo
      ? 'From must be on or before To.'
      : historyRangeReady && inclusiveDays(historyFrom, historyTo) > MAX_RANGE_DAYS
        ? `Choose a range of at most ${MAX_RANGE_DAYS} days.`
        : ''

  const dayQuery = useQuery({
    queryKey: queryKeys.employeeAttendance(employee.id, { from: markDate, to: markDate }),
    queryFn: () => listEmployeeAttendance(employee.id, { from: markDate, to: markDate }),
    enabled: tab === 'attendance' && canReadAttendance && Boolean(markDate),
  })
  const attendanceHistoryQuery = useQuery({
    queryKey: queryKeys.employeeAttendance(employee.id, { from: historyFrom, to: historyTo }),
    queryFn: () => listEmployeeAttendance(employee.id, { from: historyFrom, to: historyTo }),
    enabled: tab === 'attendance' && canReadAttendance && historyRangeReady && !historyRangeError,
  })

  const mark = (dayQuery.data?.items ?? []).find((item) => item.date === markDate) ?? null

  useEffect(() => {
    if (!employee.avatarUrl) return undefined
    let active = true
    let url = null
    fetchBlobUrl(employee.avatarUrl).then((next) => {
      if (!active) {
        if (next) URL.revokeObjectURL(next)
        return
      }
      url = next
      setAvatar(next)
    })
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [employee.avatarUrl, employee.updatedAt])

  const initials = `${employee.firstName?.[0] ?? ''}${employee.lastName?.[0] ?? ''}`.toUpperCase()

  function changeHistoryDuration(next) {
    setHistoryDuration(next)
    const preset = durationOptions.find((option) => option.value === next)
    if (!preset || next === 'custom') return
    setHistoryFrom(preset.from)
    setHistoryTo(preset.to)
  }

  async function refreshAttendance() {
    await queryClient.invalidateQueries({ queryKey: ['attendance'] })
  }

  function changeMarkDate(next) {
    if (!next) return
    if (next > today) return
    setMarkDate(next)
  }

  return (
    <Stack>
      <Head>
        <HeadMain>
          {employee.avatarUrl && avatar ? <Avatar src={avatar} alt="" /> : <Fallback>{initials}</Fallback>}
          <Identity>
            <strong>{employeeName(employee)}</strong>
            <span>
              {employee.employeeId}
              {employee.designation ? ` · ${employee.designation}` : ''}
            </span>
          </Identity>
        </HeadMain>
        {canManage ? (
          <EditIconButton type="button" aria-label={`Edit ${employeeName(employee)}`} onClick={onEdit}>
            <Icon name="edit" size={22} />
          </EditIconButton>
        ) : null}
      </Head>

      <Tabs role="tablist" aria-label="Employee sections">
        <Tab type="button" role="tab" aria-selected={tab === 'general'} active={tab === 'general'} onClick={() => setTab('general')}>
          General information
        </Tab>
        <Tab
          type="button"
          role="tab"
          aria-selected={tab === 'attendance'}
          active={tab === 'attendance'}
          onClick={() => setTab('attendance')}
          disabled={!canReadAttendance}
        >
          Attendance
        </Tab>
      </Tabs>

      {tab === 'general' ? (
        <>
          <Facts>
            <dt>Email</dt>
            <dd>{employee.email}</dd>
            <dt>Phone</dt>
            <dd>{employee.phoneNumber || '—'}</dd>
            <dt>Department</dt>
            <dd>{employee.department?.name || '—'}</dd>
            <dt>Joining date</dt>
            <dd>{formatIsoDate(employee.joiningDate)}</dd>
            <dt>Status</dt>
            <dd>{statusLabel(employee.employmentStatus)}</dd>
            <dt>Login</dt>
            <dd>{employee.userId ? 'Administrator account' : 'No login'}</dd>
            <dt>Emergency contact</dt>
            <dd>
              {employee.emergencyContact
                ? `${employee.emergencyContact.firstName} ${employee.emergencyContact.lastName} · ${employee.emergencyContact.phoneNumber}${
                    employee.emergencyContact.contactEmployeeCode ? ` · ${employee.emergencyContact.contactEmployeeCode}` : ''
                  }`
                : '—'}
            </dd>
          </Facts>

          <Section>
            <h3 style={{ fontSize: '16px' }}>Status history</h3>
            {historyQuery.isPending ? <Status>Loading history.</Status> : null}
            {historyQuery.isError ? <ErrorText>{historyQuery.error.message || 'Could not load status history'}</ErrorText> : null}
            {historyQuery.data?.length ? (
              <Days>
                {[...historyQuery.data].reverse().map((item) => (
                  <Day key={item.id}>
                    <strong>{formatIsoDate(item.effectiveDate)}</strong>
                    <span>{statusLabel(item.status)}</span>
                    {item.reason ? <span>{item.reason}</span> : null}
                  </Day>
                ))}
              </Days>
            ) : null}
            {canManage ? <StatusForm employee={employee} onChanged={onChanged} /> : null}
          </Section>

          {/* Salary section temporarily hidden — restore SalarySection + getSalaryRate/setSalaryRate imports when needed */}
        </>
      ) : null}

      {tab === 'attendance' && canReadAttendance ? (
        <>
          <ExceptionsSection
            employeeId={employee.id}
            items={exceptionsQuery.data ?? []}
            loading={exceptionsQuery.isPending}
            error={exceptionsQuery.error}
            canManage={canManage}
            onChanged={onChanged}
          />

          {statusesQuery.isError ? <ErrorText>{statusesQuery.error.message || 'Could not load statuses'}</ErrorText> : null}
          <AttendanceMarkForm
            key={`${employee.id}-${markDate}-${mark?.updatedAt ?? 'empty'}-${mark?.status ?? ''}-${(statusesQuery.data ?? []).length}`}
            employeeId={employee.id}
            date={markDate}
            mark={mark}
            statuses={statusesQuery.data ?? []}
            canManage={canManageAttendance}
            onDateChange={changeMarkDate}
            maxDate={today}
            onSaved={async (message) => {
              await refreshAttendance()
              await onChanged(message)
            }}
          />

          <Section>
            <h3 style={{ fontSize: '16px' }}>Attendance history</h3>
            <RangeFilters>
              <Select
                id="employee-attendance-history-duration"
                label="Duration"
                value={historyDuration}
                onChange={changeHistoryDuration}
                options={durationOptions.map((option) => ({ value: option.value, label: option.label }))}
              />
              {isCustomHistory ? (
                <>
                  <Input
                    id="employee-attendance-history-from"
                    name="from"
                    label="From"
                    type="date"
                    value={historyFrom}
                    max={today}
                    onChange={(event) => setHistoryFrom(event.target.value)}
                  />
                  <Input
                    id="employee-attendance-history-to"
                    name="to"
                    label="To"
                    type="date"
                    value={historyTo}
                    max={today}
                    onChange={(event) => setHistoryTo(event.target.value)}
                  />
                </>
              ) : null}
            </RangeFilters>
            {historyRangeError ? <ErrorText>{historyRangeError}</ErrorText> : null}
            {attendanceHistoryQuery.isLoading ? <Status>Loading attendance.</Status> : null}
            {attendanceHistoryQuery.isError ? (
              <ErrorText>{attendanceHistoryQuery.error.message || 'Could not load attendance'}</ErrorText>
            ) : null}
            {attendanceHistoryQuery.data ? (
              <AttendanceHistory history={attendanceHistoryQuery.data} statuses={statusesQuery.data ?? []} />
            ) : null}
          </Section>
        </>
      ) : null}

      {tab === 'attendance' && !canReadAttendance ? <Status>You do not have permission to view attendance.</Status> : null}
    </Stack>
  )
}

function StatusForm({ employee, onChanged }) {
  const [status, setStatus] = useState('')
  const [effectiveDate, setEffectiveDate] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const mutation = useMutation({
    mutationFn: () => changeEmployeeStatus({ id: employee.id, status, effectiveDate, reason }),
  })
  const options = employmentStatuses.filter((item) => item !== employee.employmentStatus)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (!status) {
      setError('Choose a status')
      return
    }
    try {
      const result = await mutation.mutateAsync()
      setReason('')
      setEffectiveDate('')
      await onChanged(result.message)
    } catch (caught) {
      const fields = caught instanceof ApiError ? fieldErrors(caught) : {}
      setError(fields.status || fields.effectiveDate || fields.reason || caught.message || 'Could not change the status')
    }
  }

  return (
    <Form onSubmit={handleSubmit}>
      {error ? <ErrorText>{error}</ErrorText> : null}
      <Select
        id="status-change"
        label="Change status"
        value={status}
        onChange={setStatus}
        options={[{ value: '', label: 'Select a status' }, ...options.map((item) => ({ value: item, label: statusLabel(item) }))]}
      />
      <Input
        id="status-date"
        name="effectiveDate"
        label="Effective date"
        type="date"
        value={effectiveDate}
        onChange={(event) => setEffectiveDate(event.target.value)}
      />
      <Input
        id="status-reason"
        name="reason"
        label="Reason"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder="Optional"
        maxLength={255}
        autoComplete="off"
      />
      <Actions>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving' : 'Update status'}
        </Button>
      </Actions>
    </Form>
  )
}

function ExceptionsSection({ employeeId, items, loading, error, canManage, onChanged }) {
  const [type, setType] = useState('ATTENDANCE_WITHOUT_TIMES')
  const [startsOn, setStartsOn] = useState('')
  const [endsOn, setEndsOn] = useState('')
  const [permanent, setPermanent] = useState(true)
  const [note, setNote] = useState('')
  const [formError, setFormError] = useState('')
  const createMutation = useMutation({
    mutationFn: () =>
      createEmployeeException(employeeId, {
        type,
        startsOn,
        endsOn: permanent ? null : endsOn || null,
        ...(note.trim() ? { note: note.trim() } : {}),
      }),
  })
  const deleteMutation = useMutation({
    mutationFn: (exceptionId) => deleteEmployeeException(employeeId, exceptionId),
  })

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    if (!type) {
      setFormError('Choose an exception type')
      return
    }
    if (!startsOn) {
      setFormError('Start date is required')
      return
    }
    if (!permanent && !endsOn) {
      setFormError('End date is required for a temporary exception')
      return
    }
    if (!permanent && endsOn < startsOn) {
      setFormError('End date must be on or after the start date')
      return
    }
    try {
      const result = await createMutation.mutateAsync()
      setType('ATTENDANCE_WITHOUT_TIMES')
      setStartsOn('')
      setEndsOn('')
      setPermanent(true)
      setNote('')
      await onChanged(result.message)
    } catch (caught) {
      const fields = caught instanceof ApiError ? fieldErrors(caught) : {}
      setFormError(fields.type || fields.startsOn || fields.endsOn || fields.note || caught.message || 'Could not save the exception')
    }
  }

  async function handleRemove(exceptionId) {
    setFormError('')
    try {
      const result = await deleteMutation.mutateAsync(exceptionId)
      await onChanged(result.message || 'Deletion successful.')
    } catch (caught) {
      setFormError(caught.message || 'Could not remove the exception')
    }
  }

  return (
    <Section>
      <h3 style={{ fontSize: '16px' }}>Exceptions</h3>
      <Status>
        Permanent has no end date. Temporary uses a start and end date. Exclude from payroll also hides the person from attendance. No attendance required allows leave marks only; payroll then uses leave deductions (first leave free) and a one-day bonus when there is no leave.
      </Status>
      {loading ? <Status>Loading exceptions.</Status> : null}
      {error ? <ErrorText>{error.message || 'Could not load exceptions'}</ErrorText> : null}
      {!loading && !error && items.length === 0 ? <Status>No exceptions.</Status> : null}
      {items.length ? (
        <Days>
          {items.map((item) => (
            <ExceptionRow key={item.id}>
              <ExceptionBody>
                <strong>{exceptionTypeLabel(item.type)}</strong>
                <ExceptionMeta>
                  {item.endsOn
                    ? `${formatIsoDate(item.startsOn)} – ${formatIsoDate(item.endsOn)} · Temporary`
                    : `${formatIsoDate(item.startsOn)} · Permanent`}
                </ExceptionMeta>
                {item.note ? <ExceptionMeta>{item.note}</ExceptionMeta> : null}
              </ExceptionBody>
              {canManage ? (
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  onClick={() => handleRemove(item.id)}
                  disabled={deleteMutation.isPending}
                >
                  Remove
                </Button>
              ) : null}
            </ExceptionRow>
          ))}
        </Days>
      ) : null}
      {canManage ? (
        <Form onSubmit={handleSubmit}>
          {formError ? <ErrorText>{formError}</ErrorText> : null}
          <ExceptionFormGrid>
            <Select
              id="exception-type"
              label="Type"
              value={type}
              onChange={setType}
              options={[{ value: '', label: 'Select a type' }, ...exceptionTypes.map((item) => ({ value: item, label: exceptionTypeLabel(item) }))]}
            />
            <Select
              id="exception-duration"
              label="Duration"
              value={permanent ? 'permanent' : 'temporary'}
              onChange={(next) => setPermanent(next === 'permanent')}
              options={[
                { value: 'permanent', label: 'Permanent' },
                { value: 'temporary', label: 'Temporary' },
              ]}
            />
            <Input
              id="exception-starts"
              name="startsOn"
              label="Starts on"
              type="date"
              value={startsOn}
              onChange={(event) => setStartsOn(event.target.value)}
            />
            <Input
              id="exception-ends"
              name="endsOn"
              label="Ends on"
              type="date"
              value={permanent ? '' : endsOn}
              onChange={(event) => setEndsOn(event.target.value)}
              disabled={permanent}
              placeholder={permanent ? 'Not used for permanent' : undefined}
            />
          </ExceptionFormGrid>
          <Input
            id="exception-note"
            name="note"
            label="Note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Optional"
            maxLength={255}
            autoComplete="off"
          />
          <Actions>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Saving' : 'Add exception'}
            </Button>
          </Actions>
        </Form>
      ) : null}
    </Section>
  )
}
