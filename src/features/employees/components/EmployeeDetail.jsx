import { styled } from '@mui/material/styles'
import { useEffect, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import Button from '../../../components/common/Button'
import Input from '../../../components/common/Input'
import Select from '../../../components/common/Select'
import { ApiError } from '../../../services/api/api-client'
import { fetchBlobUrl } from '../../../services/api/blob'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { formatIsoDate } from '../../attendance/format'
import { employeeName, employmentStatuses, exceptionTypeLabel, exceptionTypes, statusLabel } from '../labels'
import {
  changeEmployeeStatus,
  createEmployeeException,
  deleteEmployeeException,
  fieldErrors,
  getSalaryRate,
  listEmployeeExceptions,
  listStatusHistory,
  setSalaryRate,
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
  gap: 10,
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
  gap: 10,
  '@media (max-width: 560px)': { gridTemplateColumns: '1fr' },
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

export default function EmployeeDetail({ employee, canManage, canReadSalary, canManageSalary, onEdit, onDelete, onChanged }) {
  const [avatar, setAvatar] = useState(null)
  const historyQuery = useQuery({
    queryKey: queryKeys.employeeStatusHistory(employee.id),
    queryFn: () => listStatusHistory(employee.id),
  })
  const exceptionsQuery = useQuery({
    queryKey: queryKeys.employeeExceptions(employee.id),
    queryFn: () => listEmployeeExceptions(employee.id),
  })
  const salaryQuery = useQuery({
    queryKey: queryKeys.salaryRate(employee.id),
    queryFn: () => getSalaryRate(employee.id),
    enabled: canReadSalary,
  })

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

  return (
    <Stack>
      <Head>
        {employee.avatarUrl && avatar ? <Avatar src={avatar} alt="" /> : <Fallback>{initials}</Fallback>}
        <Identity>
          <strong>{employeeName(employee)}</strong>
          <span>
            {employee.employeeId}
            {employee.designation ? ` · ${employee.designation}` : ''}
          </span>
        </Identity>
      </Head>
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
      {canManage ? (
        <Actions>
          <Button type="button" variant="secondary" onClick={onEdit}>
            Edit
          </Button>
          {employee.userId ? null : (
            <Button type="button" variant="danger" onClick={onDelete}>
              Delete
            </Button>
          )}
        </Actions>
      ) : null}
      {employee.userId && canManage ? <Status>This employee has a login and cannot be deleted.</Status> : null}

      <ExceptionsSection
        employeeId={employee.id}
        items={exceptionsQuery.data ?? []}
        loading={exceptionsQuery.isPending}
        error={exceptionsQuery.error}
        canManage={canManage}
        onChanged={onChanged}
      />

      <Section>
        <h3>Status history</h3>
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

      {canReadSalary ? (
        <SalarySection employeeId={employee.id} rate={salaryQuery.data} loading={salaryQuery.isPending} error={salaryQuery.error} canManage={canManageSalary} onChanged={onChanged} />
      ) : null}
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
      <Input id="status-date" name="effectiveDate" label="Effective date" type="date" value={effectiveDate} onChange={(event) => setEffectiveDate(event.target.value)} />
      <Input id="status-reason" name="reason" label="Reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Optional" maxLength={255} autoComplete="off" />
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
      <h3>Exceptions</h3>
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
              hint={permanent ? 'Not used for permanent' : undefined}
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

function SalarySection({ employeeId, rate, loading, error, canManage, onChanged }) {
  const current = rate?.current
  const [amount, setAmount] = useState('')
  const [effectiveFrom, setEffectiveFrom] = useState('')
  const [formError, setFormError] = useState('')
  const mutation = useMutation({
    mutationFn: () => setSalaryRate({ id: employeeId, amount: amount.trim(), effectiveFrom }),
  })

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    if (!/^\d{1,10}(\.\d{1,2})?$/.test(amount.trim()) || Number(amount) <= 0) {
      setFormError('Enter an amount greater than 0, with up to 2 decimals')
      return
    }
    try {
      const result = await mutation.mutateAsync()
      setAmount('')
      setEffectiveFrom('')
      await onChanged(result.message)
    } catch (caught) {
      const fields = caught instanceof ApiError ? fieldErrors(caught) : {}
      setFormError(fields.amount || fields.effectiveFrom || caught.message || 'Could not save the salary rate')
    }
  }

  return (
    <Section>
      <h3>Salary rate</h3>
      {loading ? <Status>Loading salary.</Status> : null}
      {error ? <ErrorText>{error.message || 'Could not load the salary rate'}</ErrorText> : null}
      {current ? (
        <Status>
          {current.currencyCode} {current.amount} from {formatIsoDate(current.effectiveFrom)}
        </Status>
      ) : rate ? (
        <Status>No rate is in effect today.</Status>
      ) : null}
      {canManage ? (
        <Form onSubmit={handleSubmit}>
          {formError ? <ErrorText>{formError}</ErrorText> : null}
          <Input id="salary-amount" name="amount" label="Monthly amount" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="150000.00" autoComplete="off" />
          <Input id="salary-from" name="effectiveFrom" label="Effective from" type="date" value={effectiveFrom} onChange={(event) => setEffectiveFrom(event.target.value)} />
          <Actions>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving' : 'Save rate'}
            </Button>
          </Actions>
        </Form>
      ) : null}
    </Section>
  )
}
