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

const gridFieldStyles = {
  display: 'grid',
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
}

const TimeGrid = styled('div')({
  ...gridFieldStyles,
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  '@media (max-width: 900px)': {
    gridTemplateColumns: '1fr',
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

const HoursGrid = styled('div')({
  ...gridFieldStyles,
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  '@media (max-width: 1100px)': {
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    rowGap: tokens.fieldGap,
  },
  '@media (max-width: 600px)': {
    gridTemplateColumns: '1fr',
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
    lateDepartureAfter: rules?.lateDepartureAfter ?? '',
    overtimeAfterHours: rules?.overtimeAfterHours != null ? String(rules.overtimeAfterHours) : '',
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
      lateAfter: state.lateAfter,
      halfDayMinHours: state.halfDayMinHours,
      fullDayMinHours: state.fullDayMinHours,
      lateArrivalAfter: state.lateArrivalAfter,
      lateDepartureAfter: state.lateDepartureAfter,
      overtimeAfterHours: state.overtimeAfterHours,
      editDeadlineDay: state.editDeadlineDay,
    })
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <p>All times use the company time zone (24-hour clock).</p>
      {serverError ? <FormError>{serverError}</FormError> : null}
      <TimeGrid>
        <Input
          id="late-after"
          name="lateAfter"
          label="Late arrival after"
          hint="A first check-in after this time counts as a late arrival on the dashboard. Day status is unchanged."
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
          label="Mark half day if still on site after"
          hint="If someone checked in after this time and has not checked out yet, the day is shown as half day until check-out. Hours worked then set the final mark."
          type="time"
          value={state.lateArrivalAfter}
          required
          disabled={!canEdit}
          error={fieldMessages.lateArrivalAfter}
          onChange={(event) => setField('lateArrivalAfter', event.target.value)}
        />
        <Input
          id="late-departure-after"
          name="lateDepartureAfter"
          label="Late departure after"
          hint="A check-out after this time counts as a late departure on the dashboard. Day status is unchanged."
          type="time"
          value={state.lateDepartureAfter}
          required
          disabled={!canEdit}
          error={fieldMessages.lateDepartureAfter}
          onChange={(event) => setField('lateDepartureAfter', event.target.value)}
        />
      </TimeGrid>
      <HoursGrid>
        <Input
          id="half-day-min"
          name="halfDayMinHours"
          label="Minimum hours for a half day"
          hint="A completed day shorter than this is leave. From this many hours up to the full-day minimum is a half day."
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
          label="Minimum hours for a full day"
          hint="A completed day this long or longer is a full day."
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
          id="overtime-after-hours"
          name="overtimeAfterHours"
          label="Count overtime after hours at site"
          hint="Only time worked above this many hours between check-in and check-out counts as overtime on the dashboard."
          type="number"
          min={0}
          max={24}
          step={1}
          value={state.overtimeAfterHours}
          required
          disabled={!canEdit}
          error={fieldMessages.overtimeAfterHours}
          onChange={(event) => setField('overtimeAfterHours', event.target.value)}
        />
        <Input
          id="edit-deadline"
          name="editDeadlineDay"
          label="Last day to edit previous month"
          hint="Last month’s attendance and holidays can still be changed through this day of the current month."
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
      </HoursGrid>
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