import { styled } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Modal from '../../../components/common/Modal'
import RefreshButton from '../../../components/common/RefreshButton'
import Select from '../../../components/common/Select'
import ListPanel from '../../../components/data-display/ListPanel'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { useAuth } from '../../auth/hooks/useAuth'
import { hasPermission } from '../../auth/permissions'
import { formatIsoDate, todayInZone } from '../../attendance/format'
import HolidayForm from '../components/HolidayForm'
import HolidayTable from '../components/HolidayTable'
import { deleteHoliday, fieldErrors, listHolidays, upsertHoliday } from '../services/holidaysApi'

const Page = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
})

const TopBar = styled('div')({
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: tokens.fieldGap,
  flexWrap: 'wrap',
})

const YearField = styled('div')({
  width: 160,
  flex: '0 0 auto',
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

const Confirm = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
  maxWidth: 460,
  '& p': { margin: 0, color: tokens.textSecondary, fontSize: 14, lineHeight: 1.5 },
  '& strong': { color: tokens.text },
})

const ConfirmActions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
})

function yearBounds(year) {
  return { from: `${year}-01-01`, to: `${year}-12-31` }
}

export default function HolidaysPage() {
  const { user } = useAuth()
  const dispatch = useDispatchDialog()
  const queryClient = useQueryClient()
  const canManage = hasPermission(user, 'attendance.manage')
  const currentYear = Number(todayInZone().slice(0, 4))
  const [year, setYear] = useState(String(currentYear))
  const yearOptions = useMemo(() => {
    const options = []
    for (let value = currentYear - 2; value <= currentYear + 2; value += 1) {
      options.push({ value: String(value), label: String(value) })
    }
    return options
  }, [currentYear])
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [formError, setFormError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const range = useMemo(() => yearBounds(year), [year])

  const holidaysQuery = useQuery({
    queryKey: queryKeys.holidays(range),
    queryFn: () => listHolidays(range),
    enabled: Boolean(user) && !user.mustChangePassword,
  })

  const saveMutation = useMutation({
    mutationFn: upsertHoliday,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ['holidays'] })
      setEditing(null)
      setFormError('')
      dispatch.success(result.message || 'Updated successfully.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteHoliday,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ['holidays'] })
      setRemoving(null)
      setDeleteError('')
      dispatch.success(result.message || 'Deletion successful.')
    },
  })

  const holidays = holidaysQuery.data ?? []

  function openCreate() {
    setFormError('')
    setEditing({ mode: 'create' })
  }

  function openEdit(holiday) {
    setFormError('')
    setEditing({ mode: 'edit', holiday })
  }

  function openDelete(holiday) {
    setDeleteError('')
    setRemoving(holiday)
  }

  async function handleSave(payload) {
    setFormError('')
    try {
      await saveMutation.mutateAsync(payload)
    } catch (error) {
      const fields = error instanceof ApiError ? fieldErrors(error) : {}
      setFormError(fields.date || fields.name || error.message || 'Could not save the holiday')
      dispatch.error(error.message || 'Could not save the holiday')
    }
  }

  async function handleDelete() {
    setDeleteError('')
    try {
      await deleteMutation.mutateAsync(removing.date)
    } catch (error) {
      const message = error.message || 'Could not delete the holiday'
      setDeleteError(message)
      dispatch.error(message)
    }
  }

  const title = holidaysQuery.isSuccess
    ? `${holidays.length} ${holidays.length === 1 ? 'holiday' : 'holidays'} in ${year}`
    : 'Holidays'

  return (
    <Page>
      <TopBar>
        <YearField>
          <Select id="holidays-year" label="Year" compact value={year} onChange={setYear} options={yearOptions} />
        </YearField>
        {canManage ? (
          <Button type="button" onClick={openCreate}>
            Add holiday
          </Button>
        ) : null}
      </TopBar>

      {holidaysQuery.isError ? (
        <FormError>{holidaysQuery.error.message || 'Could not load holidays'}</FormError>
      ) : null}

      <ListPanel
        title={title}
        actions={<RefreshButton onClick={() => holidaysQuery.refetch()} fetching={holidaysQuery.isFetching} />}
      >
        {holidaysQuery.isPending ? <Status>Loading holidays.</Status> : null}
        {holidaysQuery.isSuccess ? (
          <HolidayTable
            holidays={holidays}
            canManage={canManage}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        ) : null}
      </ListPanel>

      <Modal
        open={Boolean(editing)}
        title={editing?.mode === 'edit' ? 'Edit holiday' : 'Add holiday'}
        onClose={() => {
          if (saveMutation.isPending) return
          setEditing(null)
          setFormError('')
        }}
      >
        {editing ? (
          <HolidayForm
            key={editing.holiday?.id ?? `new-${year}`}
            holiday={editing.mode === 'edit' ? editing.holiday : null}
            defaultDate={`${year}-01-01`}
            submitting={saveMutation.isPending}
            serverError={formError}
            onSubmit={handleSave}
            onCancel={() => {
              setEditing(null)
              setFormError('')
            }}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(removing)}
        title="Delete holiday"
        onClose={() => {
          if (deleteMutation.isPending) return
          setRemoving(null)
          setDeleteError('')
        }}
      >
        {removing ? (
          <Confirm>
            <p>
              Delete <strong>{removing.name}</strong> on {formatIsoDate(removing.date)}?
            </p>
            {deleteError ? <FormError>{deleteError}</FormError> : null}
            <ConfirmActions>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setRemoving(null)
                  setDeleteError('')
                }}
                disabled={deleteMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="button" variant="danger" onClick={handleDelete} disabled={deleteMutation.isPending}>
                {deleteMutation.isPending ? 'Deleting' : 'Delete'}
              </Button>
            </ConfirmActions>
          </Confirm>
        ) : null}
      </Modal>
    </Page>
  )
}
