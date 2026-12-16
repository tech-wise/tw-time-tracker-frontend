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
import { employeeName, employmentStatuses, statusLabel } from '../labels'
import { changeEmployeeStatus, fieldErrors, getSalaryRate, listStatusHistory, setSalaryRate } from '../services/employeeApi'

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
