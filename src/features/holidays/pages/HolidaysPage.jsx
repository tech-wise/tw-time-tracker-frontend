import { styled } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import Button from '../../../components/common/Button'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import Modal from '../../../components/common/Modal'
import RefreshButton, { ToolbarActions } from '../../../components/common/RefreshButton'
import Select from '../../../components/common/Select'
import DataTable from '../../../components/data-display/DataTable'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { useAuth } from '../../auth/hooks/useAuth'
import { formatIsoDate, todayInZone } from '../../attendance/format'
import { deleteHoliday, fieldErrors, hasPermission, listHolidays, upsertHoliday } from '../services/holidaysApi'

const Page = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
})

const Toolbar = styled('div')({
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: 12,
  flexWrap: 'wrap',
  width: '100%',
})

const Actions = styled('div')({
  display: 'flex',
  alignItems: 'flex-end',
  gap: 16,
  flexWrap: 'wrap',
  marginLeft: 'auto',
})

const YearField = styled('div')({
  width: 120,
  flex: '0 0 auto',
})

const PrimaryActions = styled(ToolbarActions)({
  height: 42,
  paddingLeft: 16,
  borderLeft: `1px solid ${tokens.border}`,
})

const Status = styled('p')({
  margin: 0,
  paddingBottom: 10,
  color: tokens.textSecondary,
  fontSize: 13,
  lineHeight: 1.3,
})

const FormError = styled('p')({
  margin: 0,
  color: tokens.red,
  fontSize: 13,
})

const Form = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  maxWidth: 420,
})

const FormActions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
})

const RowActions = styled('span')({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  '& button': {
    display: 'grid',
    placeItems: 'center',
    width: 32,
    height: 32,
    border: 0,
    borderRadius: 8,
    background: 'transparent',
    padding: 0,
    color: tokens.brand,
    cursor: 'pointer',
    '&:hover': { background: tokens.brandSoft },
  },
})

const DeleteAction = styled('button')({
  color: `${tokens.red} !important`,
  '&:hover': { background: `${tokens.redSoft} !important` },
})

const Confirm = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
  maxWidth: 460,
  '& p': { color: tokens.textSecondary, fontSize: 14, lineHeight: 1.5, margin: 0 },
  '& strong': { color: tokens.text },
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
  const [date, setDate] = useState('')
  const [name, setName] = useState('')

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
      dispatch.success(result.message || 'Holiday saved.')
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
    setDate(`${year}-01-01`)
    setName('')
    setEditing({ mode: 'create' })
  }

  function openEdit(holiday) {
    setFormError('')
    setDate(holiday.date)
    setName(holiday.name)
    setEditing({ mode: 'edit', holiday })
  }

  function openDelete(holiday) {
    setDeleteError('')
    setRemoving(holiday)
  }

  async function handleSave(event) {
    event.preventDefault()
    setFormError('')
    try {
      await saveMutation.mutateAsync({ date, name: name.trim() })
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

  const columns = [
    {
      key: 'date',
      header: 'Date',
      width: '140px',
      render: (row) => formatIsoDate(row.date),
    },
    { key: 'name', header: 'Name', render: (row) => row.name },
    ...(canManage
      ? [
          {
            key: 'actions',
            header: 'Action',
            width: '110px',
            render: (row) => (
              <RowActions>
                <button type="button" aria-label={`Edit ${row.name}`} onClick={() => openEdit(row)}>
                  <Icon name="edit" size={20} />
                </button>
                <DeleteAction type="button" aria-label={`Delete ${row.name}`} onClick={() => openDelete(row)}>
                  <Icon name="trash" size={20} />
                </DeleteAction>
              </RowActions>
            ),
          },
        ]
      : []),
  ]

  return (
    <Page>
      <Toolbar>
        <Status>
          {holidaysQuery.isSuccess
            ? `${holidays.length} ${holidays.length === 1 ? 'holiday' : 'holidays'} in ${year}`
            : 'Company holidays'}
        </Status>
        <Actions>
          <YearField>
            <Select id="holidays-year" label="Year" compact value={year} onChange={setYear} options={yearOptions} />
          </YearField>
          <PrimaryActions>
            <RefreshButton onClick={() => holidaysQuery.refetch()} fetching={holidaysQuery.isFetching} />
            {canManage ? (
              <Button type="button" onClick={openCreate}>
                Add holiday
              </Button>
            ) : null}
          </PrimaryActions>
        </Actions>
      </Toolbar>

      {holidaysQuery.isPending ? <Status>Loading holidays.</Status> : null}
      {holidaysQuery.isError ? (
        <FormError>{holidaysQuery.error.message || 'Could not load holidays'}</FormError>
      ) : null}
      {holidaysQuery.isSuccess ? (
        <DataTable
          columns={columns}
          rows={holidays}
          getRowKey={(row) => row.id}
          emptyLabel="No holidays in this year."
          minWidth="520px"
        />
      ) : null}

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
          <Form onSubmit={handleSave}>
            <Input
              id="holiday-date"
              label="Date"
              type="date"
              value={date}
              required
              disabled={editing.mode === 'edit'}
              onChange={(event) => setDate(event.target.value)}
            />
            <Input
              id="holiday-name"
              label="Name"
              value={name}
              required
              maxLength={120}
              placeholder="Independence Day"
              onChange={(event) => setName(event.target.value)}
            />
            {formError ? <FormError>{formError}</FormError> : null}
            <FormActions>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEditing(null)
                  setFormError('')
                }}
                disabled={saveMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saveMutation.isPending || !date || !name.trim()}>
                {saveMutation.isPending ? 'Saving' : 'Save'}
              </Button>
            </FormActions>
          </Form>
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
            <FormActions>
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
            </FormActions>
          </Confirm>
        ) : null}
      </Modal>
    </Page>
  )
}
