import { styled } from '@mui/material/styles'
import { useState } from 'react'
import Button from '../../../components/common/Button'
import Input from '../../../components/common/Input'
import { tokens } from '../../../theme'

const Form = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.fieldGap,
  maxWidth: 420,
  '& > p': { margin: 0, color: tokens.textSecondary, fontSize: 13, lineHeight: 1.5 },
})

const FormError = styled('p')({
  margin: 0,
  color: tokens.redForeground,
  fontSize: 13,
})

const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
})

export default function HolidayForm({ holiday, defaultDate, submitting, serverError, onSubmit, onCancel }) {
  const editing = Boolean(holiday)
  const [date, setDate] = useState(holiday?.date ?? defaultDate ?? '')
  const [name, setName] = useState(holiday?.name ?? '')

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit({ date, name: name.trim() })
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <p>{editing ? 'Update the holiday name for this date.' : 'Add a company holiday. Expected working days will skip this date.'}</p>
      {serverError ? <FormError>{serverError}</FormError> : null}
      <Input
        id="holiday-date"
        name="date"
        label="Date"
        type="date"
        value={date}
        required
        disabled={editing}
        onChange={(event) => setDate(event.target.value)}
      />
      <Input
        id="holiday-name"
        name="name"
        label="Name"
        value={name}
        required
        maxLength={120}
        autoComplete="off"
        placeholder="Independence Day"
        onChange={(event) => setName(event.target.value)}
      />
      <Actions>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting || !date || !name.trim()}>
          {submitting ? 'Saving' : 'Save'}
        </Button>
      </Actions>
    </Form>
  )
}
