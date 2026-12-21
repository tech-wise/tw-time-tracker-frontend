import { styled } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
import Loader from '../../../components/common/Loader'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Input from '../../../components/common/Input'
import Select from '../../../components/common/Select'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import {
  attendanceLogDurationOptions,
  clockInputValue,
  formatClock,
  formatIsoDate,
  formatStamp,
  isAttendanceDateLocked,
  OFFICE_END,
  OFFICE_START,
  sourceLabel,
  statusTone,
  todayInZone,
  unmarkedEditDeadline,
} from '../format'
import EmployeeExceptionsSection from '../../employees/components/EmployeeExceptionsSection'
import { exceptionIsActiveOn } from '../../employees/labels'
import { listEmployeeExceptions } from '../../employees/services/employeeApi'
import { useAuth } from '../../auth/hooks/useAuth'
import { hasPermission } from '../../auth/permissions'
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

const Note = styled('textarea')({
  width: '100%',
  minHeight: 72,
  padding: '10px 12px',
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  background: tokens.surface,
  resize: 'vertical',
  font: 'inherit',
  color: tokens.text,
  '&:focus': { outline: 'none', borderColor: tokens.brand },
  '&::placeholder': { color: tokens.textMuted },
})

const Form = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.fieldGap,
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
})

const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  flexWrap: 'wrap',
  gap: 10,
})

const Comments = styled('ul')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: 'none',
})

const Comment = styled('li')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  padding: '10px 12px',
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  '& p': { margin: 0, color: tokens.text, fontSize: 13, lineHeight: 1.5 },
  '& header': { display: 'flex', justifyContent: 'space-between', gap: 8, color: tokens.textSecondary, fontSize: 12 },
})

const CommentActions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 8,
})

const MAX_RANGE_DAYS = 366

function inclusiveDays(from, to) {
  const start = Date.UTC(Number(from.slice(0, 4)), Number(from.slice(5, 7)) - 1, Number(from.slice(8, 10)))
  const end = Date.UTC(Number(to.slice(0, 4)), Number(to.slice(5, 7)) - 1, Number(to.slice(8, 10)))
  return Math.round((end - start) / 86400000) + 1
}

export default function AttendanceDayDialog({ employee, date, statuses, canManage, onClose, showExceptions = true }) {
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

      {dialogLoading ? <Loader label="Loading attendance" /> : null}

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
        error={commentsQuery.isError ? commentsQuery.error.message : ''}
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
        {historyLoading ? <Loader label="Loading attendance" /> : null}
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

function initialTimes(mark, allowEmptyTimes) {
  if (mark?.checkInAt || mark?.checkOutAt) {
    return {
      checkInTime: mark.checkInAt ? clockInputValue(mark.checkInAt) : '',
      checkOutTime: mark.checkOutAt ? clockInputValue(mark.checkOutAt) : '',
    }
  }
  if (mark?.status === 'LEAVE' || allowEmptyTimes) return { checkInTime: '', checkOutTime: '' }
  return {
    checkInTime: OFFICE_START,
    checkOutTime: OFFICE_END,
  }
}

export function AttendanceMarkForm({ employeeId, date, mark, statuses, canManage, onSaved, onClose, onDateChange, maxDate }) {
  const exceptionsQuery = useQuery({
    queryKey: queryKeys.employeeExceptions(employeeId),
    queryFn: () => listEmployeeExceptions(employeeId),
  })

  if (exceptionsQuery.isPending) return null

  return (
    <MarkFormFields
      employeeId={employeeId}
      date={date}
      mark={mark}
      statuses={statuses}
      canManage={canManage}
      exceptions={exceptionsQuery.data ?? []}
      onSaved={onSaved}
      onClose={onClose}
      onDateChange={onDateChange}
      maxDate={maxDate}
    />
  )
}

function MarkFormFields({ employeeId, date, mark, statuses, canManage, exceptions, onSaved, onClose, onDateChange, maxDate }) {
  const locked = isAttendanceDateLocked(date)
  const editable = canManage && !locked
  const allowEmptyTimes = exceptions.some((item) => item.type === 'ATTENDANCE_WITHOUT_TIMES' && exceptionIsActiveOn(item, date))
  const statusOptions = statuses
  const startingTimes = initialTimes(mark, allowEmptyTimes)
  const [status, setStatus] = useState(mark?.status ?? statuses[0]?.status ?? '')
  const [note, setNote] = useState(mark?.note ?? '')
  const [checkInTime, setCheckInTime] = useState(startingTimes.checkInTime)
  const [checkOutTime, setCheckOutTime] = useState(startingTimes.checkOutTime)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)

  const saveMutation = useMutation({
    mutationFn: () =>
      markAttendance({
        employeeId,
        date,
        status,
        note: note.trim() ? note.trim() : null,
        checkInTime,
        checkOutTime,
      }),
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
    if (Boolean(checkInTime) !== Boolean(checkOutTime)) {
      setError('Enter both check-in and check-out, or leave both empty.')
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
          ? 'Saving replaces the mark for this date. This employee has an attendance exception: leave both times empty to store the mark without check-in/out. The status you choose is saved as-is.'
          : 'Saving replaces the mark for this date. Office hours are 09:00–18:00. Leave both times empty to use those hours. Leave stores no times unless you enter both. The status you choose is saved as-is.'}
      </Intro>
      {error ? <ErrorText>{error}</ErrorText> : null}
      <Select
        id="attendance-status"
        label="Status"
        value={status}
        onChange={(next) => {
          setStatus(next)
          if (next === 'LEAVE' || allowEmptyTimes) {
            setCheckInTime('')
            setCheckOutTime('')
          } else if (!checkInTime && !checkOutTime) {
            setCheckInTime(OFFICE_START)
            setCheckOutTime(OFFICE_END)
          }
        }}
        options={statusOptions.map((item) => ({ value: item.status, label: item.label }))}
      />
      <Times>
        <TimeField>
          <label htmlFor="attendance-check-in">Check in</label>
          <input id="attendance-check-in" type="time" value={checkInTime} onChange={(event) => setCheckInTime(event.target.value)} />
        </TimeField>
        <TimeField>
          <label htmlFor="attendance-check-out">Check out</label>
          <input id="attendance-check-out" type="time" value={checkOutTime} onChange={(event) => setCheckOutTime(event.target.value)} />
        </TimeField>
      </Times>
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

function CommentList({ employeeId, date, canManage, marked, comments, error, onChanged }) {
  const dispatch = useDispatchDialog()
  const [body, setBody] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState('')
  const [formError, setFormError] = useState('')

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

  async function handleDelete(commentId) {
    setFormError('')
    try {
      const result = await deleteMutation.mutateAsync(commentId)
      await onChanged()
      dispatch.success(result.message || 'Deletion successful.')
    } catch (caught) {
      setFormError(caught.message || 'Could not delete the comment')
    }
  }

  return (
    <Section>
      <h3>Comments</h3>
      {!marked ? <Status>Mark this day before adding a comment.</Status> : null}
      {error ? <ErrorText>{error}</ErrorText> : null}
      {formError ? <ErrorText>{formError}</ErrorText> : null}
      {comments.length ? (
        <Comments>
          {comments.map((comment) => (
            <Comment key={comment.id}>
              <header>
                <span>{comment.author?.name}</span>
                <span>{formatStamp(comment.updatedAt || comment.createdAt)}</span>
              </header>
              {editingId === comment.id ? (
                <Form onSubmit={handleUpdate}>
                  <Note value={draft} maxLength={1000} onChange={(event) => setDraft(event.target.value)} />
                  <CommentActions>
                    <Button type="button" size="sm" variant="secondary" onClick={() => setEditingId(null)}>
                      Cancel
                    </Button>
                    <Button type="submit" size="sm" disabled={updateMutation.isPending}>
                      {updateMutation.isPending ? 'Saving' : 'Save'}
                    </Button>
                  </CommentActions>
                </Form>
              ) : (
                <p>{comment.body}</p>
              )}
              {canManage && editingId !== comment.id ? (
                <CommentActions>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEditingId(comment.id)
                      setDraft(comment.body)
                      setFormError('')
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(comment.id)}
                    disabled={deleteMutation.isPending}
                  >
                    Delete
                  </Button>
                </CommentActions>
              ) : null}
            </Comment>
          ))}
        </Comments>
      ) : null}
      {canManage && marked ? (
        <Form onSubmit={handleAdd}>
          <Note
            value={body}
            maxLength={1000}
            placeholder="Add a comment"
            onChange={(event) => setBody(event.target.value)}
          />
          <Actions>
            <Button type="submit" disabled={addMutation.isPending}>
              {addMutation.isPending ? 'Adding' : 'Add comment'}
            </Button>
          </Actions>
        </Form>
      ) : null}
    </Section>
  )
}
