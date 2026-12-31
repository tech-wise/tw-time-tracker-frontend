import { styled } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
import { CommentComposer, CommentItem, CommentThread } from '../../../components/common/CommentThread'
import Loader from '../../../components/common/Loader'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Input from '../../../components/common/Input'
import Select from '../../../components/common/Select'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import {
  attendanceLogDurationOptions,
  clampClockToMax,
  clockDurationHours,
  clockInputValue,
  defaultCheckOutTime,
  formatClock,
  formatIsoDate,
  formatStamp,
  isAttendanceDateLocked,
  nowClockInZone,
  OFFICE_END,
  OFFICE_START,
  sourceLabel,
  statusesForWorkedHours,
  statusTone,
  todayInZone,
  unmarkedEditDeadline,
} from '../format'
import EmployeeExceptionsSection from '../../employees/components/EmployeeExceptionsSection'
import { exceptionIsActiveOn } from '../../employees/labels'
import { listEmployeeExceptions } from '../../employees/services/employeeApi'
import { useAuth } from '../../auth/hooks/useAuth'
import { canAddAttendanceComment, canDeleteAttendanceComment, hasPermission } from '../../auth/permissions'
import {
  addAttendanceComment,
  deleteAttendanceComment,
  fieldErrors,
  listAttendanceComments,
  listEmployeeAttendance,
  markAttendance,
  unmarkAttendance,
  updateAttendanceComment,
} from '../services/attendanceApi'
import { getMachineAttendanceRules } from '../services/attendanceRulesApi'

const Stack = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 18,
})

const Intro = styled('p')({
  margin: 0,
  color: tokens.textSecondary,
  fontSize: 13,
  lineHeight: 1.5,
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
  color: tokens.redForeground,
  fontSize: 13,
})

const Section = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  '& h3': { margin: 0, fontSize: 14, fontWeight: 650, color: tokens.text },
})

const Summary = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
})

const Count = styled('span', {
  shouldForwardProp: (prop) => prop !== 'tone',
})(({ tone }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  height: 28,
  padding: '0 10px',
  borderRadius: 999,
  background: tone.background,
  color: tone.color,
  fontSize: 12,
  fontWeight: 650,
}))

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
  alignItems: 'center',
  gap: 8,
  padding: '10px 12px',
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  background: tokens.surface,
  '& strong': { color: tokens.text, fontSize: 13 },
  '& > span:not(:nth-child(2))': { color: tokens.textSecondary, fontSize: 12 },
})

const Times = styled('div')({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: tokens.fieldGap,
})

const TimeField = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  '& label': { fontSize: 13, fontWeight: 600, color: tokens.textSecondary },
  '& input': {
    minHeight: 42,
    padding: '0 12px',
    border: `1px solid ${tokens.border}`,
    borderRadius: 12,
    background: tokens.surface,
    font: 'inherit',
    color: tokens.text,
  },
  '& input:focus': { outline: 'none', borderColor: tokens.brand },
  '& input:disabled': {
    background: tokens.surfaceMuted,
    color: tokens.textMuted,
    cursor: 'not-allowed',
  },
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

export default function AttendanceDayDialog({ employee, date, statuses, canManage, onClose, showExceptions = true, showLoader = true }) {
  const { user } = useAuth()
  const canManageEmployees = hasPermission(user, 'employees.manage')
  const dispatch = useDispatchDialog()
  const queryClient = useQueryClient()
  const durationOptions = useMemo(() => attendanceLogDurationOptions(todayInZone()), [])
  const defaultDuration = durationOptions.find((option) => option.value === 'this_month') ?? durationOptions[0]
  const [duration, setDuration] = useState(defaultDuration.value)
  const [from, setFrom] = useState(defaultDuration.from)
  const [to, setTo] = useState(defaultDuration.to)
  const isCustom = duration === 'custom'
  const rangeReady = Boolean(from && to)
  const rangeOrderError = rangeReady && from > to ? 'From must be on or before To.' : ''
  const rangeSpanError =
    rangeReady && !rangeOrderError && inclusiveDays(from, to) > MAX_RANGE_DAYS
      ? `Choose a range of at most ${MAX_RANGE_DAYS} days.`
      : ''
  const rangeError = rangeOrderError || rangeSpanError
  const exceptionsQuery = useQuery({
    queryKey: queryKeys.employeeExceptions(employee.id),
    queryFn: () => listEmployeeExceptions(employee.id),
    enabled: showExceptions,
  })
  const historyQuery = useQuery({
    queryKey: queryKeys.employeeAttendance(employee.id, { from, to }),
    queryFn: () => listEmployeeAttendance(employee.id, { from, to }),
    enabled: rangeReady && !rangeError,
  })
  const dayQuery = useQuery({
    queryKey: queryKeys.employeeAttendance(employee.id, { from: date, to: date }),
    queryFn: () => listEmployeeAttendance(employee.id, { from: date, to: date }),
    enabled: Boolean(date),
  })

  function changeDuration(next) {
    setDuration(next)
    const preset = durationOptions.find((option) => option.value === next)
    if (!preset || next === 'custom') return
    setFrom(preset.from)
    setTo(preset.to)
  }
  const mark = (dayQuery.data?.items ?? []).find((item) => item.date === date) ?? null
  const commentsQuery = useQuery({
    queryKey: queryKeys.attendanceComments(employee.id, date),
    queryFn: () => listAttendanceComments(employee.id, date),
    enabled: Boolean(mark),
  })
  const dialogLoading =
    dayQuery.isPending ||
    (showExceptions && exceptionsQuery.isPending) ||
    (Boolean(mark) && commentsQuery.isLoading && !commentsQuery.data)
  const historyLoading = !dialogLoading && historyQuery.isLoading && !historyQuery.data

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ['attendance'] })
  }

  async function refreshExceptions(message) {
    await queryClient.invalidateQueries({ queryKey: queryKeys.employeeExceptions(employee.id) })
    if (message) dispatch.success(message)
  }

  return (
    <Stack>
      <Intro>
        {employee.employeeId}
        {employee.designation ? ` · ${employee.designation}` : ''}
        {employee.department?.name ? ` · ${employee.department.name}` : ''}
      </Intro>

      {dialogLoading && showLoader ? <Loader label="Loading attendance" /> : null}

      {dialogLoading ? null : (
      <>
      <AttendanceMarkForm
        key={`${employee.id}-${date}-${mark?.updatedAt ?? 'empty'}-${mark?.status ?? ''}-${statuses.length}`}
        employeeId={employee.id}
        date={date}
        mark={mark}
        statuses={statuses}
        canManage={canManage}
        onSaved={async (message) => {
          await refresh()
          dispatch.success(message || 'Updated successfully.')
        }}
        onClose={onClose}
      />

      <CommentList
        employeeId={employee.id}
        date={date}
        canManage={canManage}
        marked={Boolean(mark)}
        comments={mark ? (commentsQuery.data ?? []) : []}
        loading={Boolean(mark) && commentsQuery.isPending}
        error={mark && commentsQuery.isError ? commentsQuery.error.message : ''}
        onChanged={refresh}
      />

      <Section>
        <h3 style={{ fontSize: '16px' }}>Attendance history</h3>
        <RangeFilters>
          <Select
            id="attendance-history-duration"
            label="Duration"
            value={duration}
            onChange={changeDuration}
            options={durationOptions.map((option) => ({ value: option.value, label: option.label }))}
          />
          {isCustom ? (
            <>
              <Input
                id="attendance-history-from"
                name="from"
                label="From"
                type="date"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
              />
              <Input
                id="attendance-history-to"
                name="to"
                label="To"
                type="date"
                value={to}
                onChange={(event) => setTo(event.target.value)}
              />
            </>
          ) : null}
        </RangeFilters>
        {rangeError ? <ErrorText>{rangeError}</ErrorText> : null}
        {historyLoading && showLoader ? <Loader label="Loading attendance" /> : null}
        {historyQuery.isError ? <ErrorText>{historyQuery.error.message || 'Could not load attendance'}</ErrorText> : null}
        {historyQuery.data ? <AttendanceHistory history={historyQuery.data} statuses={statuses} /> : null}
      </Section>

      {showExceptions ? (
        <EmployeeExceptionsSection
          employeeId={employee.id}
          items={exceptionsQuery.data ?? []}
          error={exceptionsQuery.error}
          canManage={canManageEmployees}
          onChanged={refreshExceptions}
        />
      ) : null}
      </>
      )}
    </Stack>
  )
}

export function AttendanceHistory({ history, statuses }) {
  const labels = new Map(statuses.map((item) => [item.status, item.label]))
  const counts = Object.entries(history.summary ?? {}).filter(([, count]) => count > 0)

  return (
    <Section>
      <h3>
        {formatIsoDate(history.from)} – {formatIsoDate(history.to)}
      </h3>
      {counts.length ? (
        <Summary>
          {counts.map(([status, count]) => (
            <Count key={status} tone={statusTone(status)}>
              {count} {labels.get(status) ?? status}
            </Count>
          ))}
        </Summary>
      ) : (
        <Status>No marks in this range.</Status>
      )}
      {history.items?.length ? (
        <Days>
          {[...history.items].reverse().map((item) => (
            <Day key={item.date}>
              <strong>{formatIsoDate(item.date)}</strong>
              <Count tone={statusTone(item.status)}>{item.label}</Count>
              <span>{sourceLabel(item.source)}</span>
              {item.checkInAt ? <span>In {formatClock(item.checkInAt)}</span> : null}
              {item.checkOutAt ? <span>Out {formatClock(item.checkOutAt)}</span> : null}
              {item.note ? <span>{item.note}</span> : null}
            </Day>
          ))}
        </Days>
      ) : null}
    </Section>
  )
}

function initialTimes(mark, allowEmptyTimes, date) {
  const checkoutMax = date === todayInZone() ? nowClockInZone() : ''
  if (mark?.checkInAt || mark?.checkOutAt) {
    return {
      checkInTime: mark.checkInAt ? clockInputValue(mark.checkInAt) : '',
      checkOutTime: clampClockToMax(mark.checkOutAt ? clockInputValue(mark.checkOutAt) : '', checkoutMax),
    }
  }
  if (mark?.status === 'LEAVE' || allowEmptyTimes) return { checkInTime: '', checkOutTime: '' }
  return {
    checkInTime: OFFICE_START,
    checkOutTime: defaultCheckOutTime(date),
  }
}

export function AttendanceMarkForm({ employeeId, date, mark, statuses, canManage, onSaved, onClose, onDateChange, maxDate }) {
  const exceptionsQuery = useQuery({
    queryKey: queryKeys.employeeExceptions(employeeId),
    queryFn: () => listEmployeeExceptions(employeeId),
  })
  const rulesQuery = useQuery({
    queryKey: queryKeys.attendanceMachineRules,
    queryFn: getMachineAttendanceRules,
  })

  if (exceptionsQuery.isPending || rulesQuery.isPending) return <Loader label="Loading attendance" />

  return (
    <MarkFormFields
      employeeId={employeeId}
      date={date}
      mark={mark}
      statuses={statuses}
      canManage={canManage}
      exceptions={exceptionsQuery.data ?? []}
      rules={rulesQuery.data ?? {}}
      onSaved={onSaved}
      onClose={onClose}
      onDateChange={onDateChange}
      maxDate={maxDate}
    />
  )
}

function workedHoursForMark({ checkInTime, checkOutTime, allowEmptyTimes, date }) {
  const hours = clockDurationHours(checkInTime, checkOutTime)
  if (hours != null) return hours
  if (!checkInTime && !checkOutTime) {
    return allowEmptyTimes ? null : clockDurationHours(OFFICE_START, defaultCheckOutTime(date))
  }
  return null
}

function MarkFormFields({ employeeId, date, mark, statuses, canManage, exceptions, rules, onSaved, onClose, onDateChange, maxDate }) {
  const locked = isAttendanceDateLocked(date)
  const editable = canManage && !locked
  const allowEmptyTimes = exceptions.some((item) => item.type === 'ATTENDANCE_WITHOUT_TIMES' && exceptionIsActiveOn(item, date))
  const startingTimes = initialTimes(mark, allowEmptyTimes, date)
  const [status, setStatus] = useState(mark?.status ?? statuses[0]?.status ?? '')
  const [note, setNote] = useState(mark?.note ?? '')
  const [checkInTime, setCheckInTime] = useState(startingTimes.checkInTime)
  const [checkOutTime, setCheckOutTime] = useState(startingTimes.checkOutTime)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [nowClock, setNowClock] = useState(() => nowClockInZone())
  const markingToday = date === todayInZone()
  const checkoutMax = markingToday ? nowClock : undefined
  const workedHours = workedHoursForMark({ checkInTime, checkOutTime, allowEmptyTimes, date })
  const statusOptions = useMemo(
    () => statusesForWorkedHours(statuses, workedHours, rules),
    [statuses, workedHours, rules],
  )
  const leaveOnly = statusOptions.length > 0 && statusOptions.every((item) => item.status === 'LEAVE')
  const timesDisabled = status === 'LEAVE' && !leaveOnly

  useEffect(() => {
    if (statusOptions.length === 0) return
    if (statusOptions.some((item) => item.status === status)) return
    setStatus(statusOptions[0].status)
  }, [status, statusOptions])

  useEffect(() => {
    if (!markingToday) return undefined
    const tick = () => setNowClock(nowClockInZone())
    tick()
    const timer = setInterval(tick, 30000)
    return () => clearInterval(timer)
  }, [markingToday])

  useEffect(() => {
    if (!checkoutMax || !checkOutTime || checkOutTime <= checkoutMax) return
    setCheckOutTime(checkoutMax)
  }, [checkoutMax, checkOutTime])

  const saveMutation = useMutation({
    mutationFn: () => {
      const useTodayOfficeDefault =
        status !== 'LEAVE' && markingToday && !allowEmptyTimes && !checkInTime && !checkOutTime
      return markAttendance({
        employeeId,
        date,
        status,
        note: note.trim() ? note.trim() : null,
        checkInTime: status === 'LEAVE' ? '' : useTodayOfficeDefault ? OFFICE_START : checkInTime,
        checkOutTime:
          status === 'LEAVE'
            ? ''
            : useTodayOfficeDefault
              ? defaultCheckOutTime(date, todayInZone(), nowClock)
              : clampClockToMax(checkOutTime, checkoutMax),
      })
    },
  })
  const removeMutation = useMutation({
    mutationFn: () => unmarkAttendance({ employeeId, date }),
  })
  const pending = saveMutation.isPending || removeMutation.isPending

  async function handleSave(event) {
    event.preventDefault()
    setError('')
    if (!status) {
      setError('Choose a status')
      return
    }
    if (status !== 'LEAVE' && Boolean(checkInTime) !== Boolean(checkOutTime)) {
      setError('Enter both check-in and check-out, or leave both empty.')
      return
    }
    if (status !== 'LEAVE' && checkoutMax && checkOutTime && checkOutTime > checkoutMax) {
      setError('Check-out cannot be later than the current time.')
      return
    }
    try {
      const result = await saveMutation.mutateAsync()
      await onSaved(result.message)
    } catch (caught) {
      const fields = caught instanceof ApiError ? fieldErrors(caught) : {}
      setError(fields.status || fields.note || fields.checkInTime || fields.checkOutTime || caught.message || 'Could not save the mark')
    }
  }

  async function handleRemove() {
    setError('')
    try {
      const result = await removeMutation.mutateAsync()
      setConfirming(false)
      await onSaved(result.message || 'Deletion successful.')
    } catch (caught) {
      setError(caught.message || 'Could not remove the mark')
    }
  }

  if (!editable) {
    return (
      <Section>
        <h3 style={{ fontSize: '16px' }}>Marked attendance</h3>
        {onDateChange ? (
          <Input
            id="attendance-mark-date"
            name="date"
            label="Date"
            type="date"
            value={date}
            max={maxDate || todayInZone()}
            onChange={(event) => onDateChange(event.target.value)}
          />
        ) : (
          <Intro>{formatIsoDate(date)}</Intro>
        )}
        <Intro>
          {mark
            ? `${mark.label}${mark.checkInAt ? ` · in ${formatClock(mark.checkInAt)}` : ''}${mark.checkOutAt ? ` · out ${formatClock(mark.checkOutAt)}` : ''}${mark.markedBy?.name ? ` · marked by ${mark.markedBy.name}` : ''}`
            : 'Not marked'}
        </Intro>
        {locked ? (
          <Intro>
            This day is locked after {formatIsoDate(unmarkedEditDeadline(date))}. Unmarked catch-up is only allowed through the 2nd of the following month.
          </Intro>
        ) : null}
      </Section>
    )
  }

  return (
    <Section as="form" onSubmit={handleSave}>
      <h3 style={{ fontSize: '16px' }}>Marked attendance</h3>
      {onDateChange ? (
        <Input
          id="attendance-mark-date"
          name="date"
          label="Date"
          type="date"
          value={date}
          max={maxDate || todayInZone()}
          onChange={(event) => onDateChange(event.target.value)}
        />
      ) : (
        <Intro>{formatIsoDate(date)}</Intro>
      )}
      <Intro>
        {allowEmptyTimes
          ? 'Saving replaces the mark for this date. This employee has an attendance exception: leave both times empty to store the mark without check-in/out. Status options follow the check-in and check-out span against the attendance rules.'
          : 'Saving replaces the mark for this date. Office hours are 09:00–18:00. Leave both times empty to use those hours. Status options follow the check-in and check-out span against the half-day and full-day rules. Leave stores no times.'}
      </Intro>
      {error ? <ErrorText>{error}</ErrorText> : null}
      <Times>
        <TimeField>
          <label htmlFor="attendance-check-in">Check in</label>
          <input
            id="attendance-check-in"
            type="time"
            value={checkInTime}
            disabled={timesDisabled}
            onChange={(event) => setCheckInTime(event.target.value)}
          />
        </TimeField>
        <TimeField>
          <label htmlFor="attendance-check-out">Check out</label>
          <input
            id="attendance-check-out"
            type="time"
            value={checkOutTime}
            max={checkoutMax}
            disabled={timesDisabled}
            onChange={(event) => setCheckOutTime(clampClockToMax(event.target.value, checkoutMax))}
          />
        </TimeField>
      </Times>
      <Select
        id="attendance-status"
        label="Status"
        value={status}
        onChange={(next) => {
          setStatus(next)
          if (next !== 'LEAVE' && !allowEmptyTimes && !checkInTime && !checkOutTime) {
            setCheckInTime(OFFICE_START)
            setCheckOutTime(defaultCheckOutTime(date))
          }
        }}
        options={statusOptions.map((item) => ({ value: item.status, label: item.label }))}
      />
      <Input
        id="attendance-note"
        name="note"
        label="Note"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Optional"
        maxLength={255}
        autoComplete="off"
      />
      {confirming ? (
        <Intro>Remove this mark? Comments on this day are removed with it.</Intro>
      ) : null}
      <Actions>
        {onClose ? (
          <Button type="button" variant="secondary" onClick={onClose} disabled={pending}>
            Close
          </Button>
        ) : null}
        {mark && !confirming ? (
          <Button type="button" variant="danger" onClick={() => setConfirming(true)} disabled={pending}>
            Remove mark
          </Button>
        ) : null}
        {confirming ? (
          <Button type="button" variant="secondary" onClick={() => setConfirming(false)} disabled={pending}>
            Keep mark
          </Button>
        ) : null}
        {confirming ? (
          <Button type="button" variant="danger" onClick={handleRemove} disabled={pending}>
            {removeMutation.isPending ? 'Removing' : 'Remove'}
          </Button>
        ) : (
          <Button type="submit" disabled={pending || statuses.length === 0}>
            {saveMutation.isPending ? 'Saving' : 'Save mark'}
          </Button>
        )}
      </Actions>
    </Section>
  )
}

function commentWasEdited(comment) {
  if (!comment?.createdAt || !comment?.updatedAt) return false
  return new Date(comment.updatedAt).getTime() - new Date(comment.createdAt).getTime() > 1000
}

function CommentList({ employeeId, date, canManage, marked, comments, loading, error, onChanged }) {
  const { user } = useAuth()
  const dispatch = useDispatchDialog()
  const [body, setBody] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState('')
  const [formError, setFormError] = useState('')
  const canAdd = canManage && canAddAttendanceComment(user)
  const orderedComments = useMemo(() => {
    return [...comments].sort((left, right) => {
      const leftTime = new Date(left.createdAt || left.updatedAt || 0).getTime()
      const rightTime = new Date(right.createdAt || right.updatedAt || 0).getTime()
      return rightTime - leftTime
    })
  }, [comments])

  const addMutation = useMutation({
    mutationFn: () => addAttendanceComment({ employeeId, date, body: body.trim() }),
  })
  const updateMutation = useMutation({
    mutationFn: () => updateAttendanceComment({ employeeId, date, commentId: editingId, body: draft.trim() }),
  })
  const deleteMutation = useMutation({
    mutationFn: (commentId) => deleteAttendanceComment({ employeeId, date, commentId }),
  })

  async function handleAdd(event) {
    event.preventDefault()
    setFormError('')
    if (!canAdd) {
      setFormError('Only an administrator or the CEO can add a comment.')
      return
    }
    if (!body.trim()) {
      setFormError('Write a comment')
      return
    }
    try {
      const result = await addMutation.mutateAsync()
      setBody('')
      await onChanged()
      dispatch.success(result.message || 'Creation successful.')
    } catch (caught) {
      const fields = caught instanceof ApiError ? fieldErrors(caught) : {}
      setFormError(fields.body || caught.message || 'Could not add the comment')
    }
  }

  async function handleUpdate(event) {
    event.preventDefault()
    setFormError('')
    if (!draft.trim()) {
      setFormError('Write a comment')
      return
    }
    try {
      const result = await updateMutation.mutateAsync()
      setEditingId(null)
      setDraft('')
      await onChanged()
      dispatch.success(result.message || 'Updated successfully.')
    } catch (caught) {
      const fields = caught instanceof ApiError ? fieldErrors(caught) : {}
      setFormError(fields.body || caught.message || 'Could not update the comment')
    }
  }

  async function handleDelete(comment) {
    setFormError('')
    if (!canDeleteAttendanceComment(user, comment, { canManage })) {
      setFormError('You can delete your comment only within 24 hours.')
      return
    }
    try {
      const result = await deleteMutation.mutateAsync(comment.id)
      await onChanged()
      dispatch.success(result.message || 'Deletion successful.')
    } catch (caught) {
      setFormError(caught.message || 'Could not delete the comment')
    }
  }

  return (
    <CommentThread
      hint={!marked ? 'Mark this day before adding a comment.' : ''}
      loading={loading}
      error={error}
      formError={formError}
      emptyLabel={marked && !loading && !error && comments.length === 0 ? 'No comments yet.' : ''}
      composer={
        canAdd && marked ? (
          <CommentComposer
            id="attendance-comment"
            author={user}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onSubmit={handleAdd}
            onCancel={() => {
              setBody('')
              setFormError('')
            }}
            pending={addMutation.isPending}
            placeholder="Add a comment"
            submitLabel="Comment"
            pendingLabel="Adding"
          />
        ) : null
      }
    >
      {orderedComments.map((comment) => (
        <CommentItem
          key={comment.id}
          author={comment.author}
          timestamp={formatStamp(comment.createdAt || comment.updatedAt)}
          edited={commentWasEdited(comment)}
          body={comment.body}
          canEdit={canManage}
          canDelete={canDeleteAttendanceComment(user, comment, { canManage })}
          editing={editingId === comment.id}
          editValue={draft}
          onEditChange={(event) => setDraft(event.target.value)}
          onStartEdit={() => {
            setEditingId(comment.id)
            setDraft(comment.body)
            setFormError('')
          }}
          onCancelEdit={() => {
            setEditingId(null)
            setDraft('')
          }}
          onSaveEdit={handleUpdate}
          onDelete={() => handleDelete(comment)}
          saving={updateMutation.isPending}
          deleting={deleteMutation.isPending}
        />
      ))}
    </CommentThread>
  )
}
