import { styled } from '@mui/material/styles'
import { useEffect, useState } from 'react'
import Button from '../../../components/common/Button'
import Input from '../../../components/common/Input'
import { tokens } from '../../../theme'

const Form = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.fieldGap,
  width: '100%',
  '& > p': { margin: 0, color: tokens.textSecondary, fontSize: 13, lineHeight: 1.5 },
})

const Grid = styled('div')({
  display: 'grid',
  gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
  gridTemplateRows: 'auto auto auto',
  columnGap: tokens.fieldGap,
  rowGap: 6,
  '& > div': {
    display: 'grid',
    gridTemplateRows: 'subgrid',
    gridRow: 'span 3',
    gap: 6,
    alignContent: 'start',
  },
  '& > div > div:first-of-type': {
    alignItems: 'end',
  },
  '& label': {
    lineHeight: 1.3,
  },
  '@media (max-width: 900px)': {
    gridTemplateColumns: '1fr',
    gridTemplateRows: 'none',
    rowGap: tokens.fieldGap,
    '& > div': {
      display: 'flex',
      flexDirection: 'column',
      gridRow: 'auto',
      gap: 6,
    },
    '& > div > div:first-of-type': {
      alignItems: 'center',
    },
  },
})

const FormError = styled('p')({
  margin: 0,
  color: tokens.redForeground,
  fontSize: 13,
})

const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-start',
  gap: 10,
})

function rulesToState(rules) {
  return {
    lateAfter: rules?.lateAfter ?? '',
    halfDayMinHours: rules?.halfDayMinHours != null ? String(rules.halfDayMinHours) : '',
    fullDayMinHours: rules?.fullDayMinHours != null ? String(rules.fullDayMinHours) : '',
    lateArrivalAfter: rules?.lateArrivalAfter ?? '',
    editDeadlineDay: rules?.editDeadlineDay != null ? String(rules.editDeadlineDay) : '',
  }
}

export default function AttendanceRulesForm({ rules, canEdit, submitting, serverError, fieldMessages = {}, onSubmit }) {
  const [state, setState] = useState(() => rulesToState(rules))

  useEffect(() => {
    setState(rulesToState(rules))
  }, [rules])

  function setField(name, value) {
    setState((current) => ({ ...current, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit({
      lateAfter: state.lateAfter.trim(),
      halfDayMinHours: Number(state.halfDayMinHours),
      fullDayMinHours: Number(state.fullDayMinHours),
      lateArrivalAfter: state.lateArrivalAfter.trim(),
      editDeadlineDay: Number(state.editDeadlineDay),
    })
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <p>All times use the company time zone (24-hour clock).</p>
      {serverError ? <FormError>{serverError}</FormError> : null}
      <Grid>
        <Input
          id="late-after"
          name="lateAfter"
          label="Late for dashboard stats after"
          hint="First check-in after this time counts in late-arrival and punctuality metrics only—not in full/half/leave status."
          type="time"
          value={state.lateAfter}
          required
          disabled={!canEdit}
          error={fieldMessages.lateAfter}
          onChange={(event) => setField('lateAfter', event.target.value)}
        />
        <Input
          id="late-arrival-after"
          name="lateArrivalAfter"
          label="Half day while still checked in after"
          hint="If someone has checked in but not out yet, arriving after this time is shown as half day until check-out; hours worked then set the final mark."
          type="time"
          value={state.lateArrivalAfter}
          required
          disabled={!canEdit}
          error={fieldMessages.lateArrivalAfter}
          onChange={(event) => setField('lateArrivalAfter', event.target.value)}
        />
        <Input
          id="half-day-min"
          name="halfDayMinHours"
          label="Half day minimum (hours)"
          type="number"
          min={0}
          max={24}
          step={1}
          value={state.halfDayMinHours}
          required
          disabled={!canEdit}
          error={fieldMessages.halfDayMinHours}
          onChange={(event) => setField('halfDayMinHours', event.target.value)}
        />
        <Input
          id="full-day-min"
          name="fullDayMinHours"
          label="Full day minimum (hours)"
          type="number"
          min={0}
          max={24}
          step={1}
          value={state.fullDayMinHours}
          required
          disabled={!canEdit}
          error={fieldMessages.fullDayMinHours}
          onChange={(event) => setField('fullDayMinHours', event.target.value)}
        />
        <Input
          id="edit-deadline"
          name="editDeadlineDay"
          label="Edit deadline day (next month)"
          type="number"
          min={1}
          max={28}
          step={1}
          value={state.editDeadlineDay}
          required
          disabled={!canEdit}
          error={fieldMessages.editDeadlineDay}
          onChange={(event) => setField('editDeadlineDay', event.target.value)}
        />
      </Grid>
      {canEdit ? (
        <Actions>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving' : 'Save rules'}
          </Button>
        </Actions>
      ) : null}
    </Form>
  )
}