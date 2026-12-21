import { styled } from '@mui/material/styles'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import Button from '../../../components/common/Button'
import Loader from '../../../components/common/Loader'
import Input from '../../../components/common/Input'
import Select from '../../../components/common/Select'
import { ApiError } from '../../../services/api/api-client'
import { tokens } from '../../../theme'
import { formatIsoDate } from '../../attendance/format'
import { exceptionTypeLabel, exceptionTypes } from '../labels'
import { createEmployeeException, deleteEmployeeException, fieldErrors } from '../services/employeeApi'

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

const ExceptionRow = styled('li')({
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  alignItems: 'center',
  gap: 12,
  padding: '12px 14px',
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  background: tokens.surface,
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

const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  flexWrap: 'wrap',
  gap: 10,
})

export default function EmployeeExceptionsSection({ employeeId, items, loading, error, canManage, onChanged }) {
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
        Permanent has no end date. Temporary uses a start and end date. Exclude from payroll also hides the person from attendance. No
        attendance required allows leave marks only; payroll then uses leave deductions (first leave free) and a one-day bonus when there
        is no leave.
      </Status>
      {loading ? <Loader label="Loading exceptions" compact /> : null}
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
