import { styled } from '@mui/material/styles'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Button from '../../../components/common/Button'
import Loader from '../../../components/common/Loader'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Input from '../../../components/common/Input'
import RefreshButton, { ToolbarActions } from '../../../components/common/RefreshButton'
import DataTable from '../../../components/data-display/DataTable'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { useAuth } from '../../auth/hooks/useAuth'
import { hasPermission } from '../../auth/permissions'
import { createPayrollPeriod, fieldErrors, finalizePayrollPeriod, getPayrollPeriod, listPayrollPeriods, recalculatePayrollPeriod } from '../services/salaryApi'

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function monthName(month) {
  return months[(month ?? 1) - 1] ?? String(month)
}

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
})

const Create = styled('form')({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  gap: tokens.fieldGap,
})

const Status = styled('p')({
  margin: 0,
  color: tokens.textSecondary,
  fontSize: 13,
})

const FormError = styled('p')({
  margin: 0,
  color: tokens.redForeground,
  fontSize: 13,
})

const Periods = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
})

const PeriodButton = styled('button', {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
  border: `1px solid ${active ? tokens.brand : tokens.border}`,
  background: active ? tokens.brandSoft : '#fff',
  color: active ? tokens.brandForeground : tokens.text,
  borderRadius: 999,
  padding: '6px 12px',
  font: 'inherit',
  fontSize: 13,
  fontWeight: 650,
}))

const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
})

const Name = styled('span')({
  color: tokens.text,
  fontWeight: 600,
})

export default function PayrollPage() {
  const { user } = useAuth()
  const dispatch = useDispatchDialog()
  const queryClient = useQueryClient()
  const canManage = hasPermission(user, 'salary.manage')
  const now = new Date()
  const [year, setYear] = useState(String(now.getFullYear()))
  const [month, setMonth] = useState(String(now.getMonth() + 1))
  const [selectedId, setSelectedId] = useState(null)
  const [error, setError] = useState('')

  const periodsQuery = useQuery({
    queryKey: queryKeys.payrollPeriods,
    queryFn: listPayrollPeriods,
  })
  const periodQuery = useQuery({
    queryKey: queryKeys.payrollPeriod(selectedId),
    queryFn: () => getPayrollPeriod(selectedId),
    enabled: Boolean(selectedId),
  })

  const createMutation = useMutation({
    mutationFn: () => createPayrollPeriod({ year, month }),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.payrollPeriods })
      setSelectedId(result.data?.period?.id ?? null)
      setError('')
      dispatch.success(result.message || 'Record added successfully.')
    },
  })
  const recalculateMutation = useMutation({
    mutationFn: () => recalculatePayrollPeriod(selectedId),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.payrollPeriods })
      await queryClient.invalidateQueries({ queryKey: queryKeys.payrollPeriod(selectedId) })
      dispatch.success(result.message || 'Updated successfully.')
    },
  })
  const finalizeMutation = useMutation({
    mutationFn: () => finalizePayrollPeriod(selectedId),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.payrollPeriods })
      await queryClient.invalidateQueries({ queryKey: queryKeys.payrollPeriod(selectedId) })
      dispatch.success(result.message || 'Updated successfully.')
    },
  })

  const periods = periodsQuery.data ?? []
  const detail = periodQuery.data
  const payslips = detail?.items ?? []
  const draft = detail?.period?.status === 'DRAFT'

  async function handleCreate(event) {
    event.preventDefault()
    setError('')
    try {
      await createMutation.mutateAsync()
    } catch (caught) {
      const fields = caught instanceof ApiError ? fieldErrors(caught) : {}
      const message = fields.year || fields.month || caught.message || 'Could not create the payroll period'
      setError(message)
      dispatch.error(caught.message || message)
    }
  }

  async function run(action) {
    setError('')
    try {
      await action()
    } catch (caught) {
      setError(caught.message || 'Could not update the payroll period')
      dispatch.error(caught.message || 'Could not update the payroll period')
    }
  }

  return (
    <Page>
      <Toolbar>
        <Status>{periodsQuery.isSuccess ? `${periods.length} ${periods.length === 1 ? 'period' : 'periods'}` : 'Payroll'}</Status>
        <ToolbarActions>
          <RefreshButton
            onClick={() => {
              periodsQuery.refetch()
              if (selectedId) periodQuery.refetch()
            }}
            fetching={periodsQuery.isFetching || periodQuery.isFetching}
          />
          {canManage ? (
            <Create onSubmit={handleCreate}>
              <Input id="payroll-year" name="year" label="Year" value={year} onChange={(event) => setYear(event.target.value)} inputMode="numeric" />
              <Input id="payroll-month" name="month" label="Month" value={month} onChange={(event) => setMonth(event.target.value)} inputMode="numeric" />
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Creating' : 'Create period'}
              </Button>
            </Create>
          ) : null}
        </ToolbarActions>
      </Toolbar>

      {error ? <FormError>{error}</FormError> : null}
      {periodsQuery.isPending ? <Loader label="Loading payroll periods" /> : null}
      {periodsQuery.isError ? <FormError>{periodsQuery.error.message || 'Could not load payroll periods'}</FormError> : null}
      {periodsQuery.isSuccess && periods.length === 0 ? <Status>No payroll periods yet.</Status> : null}
      {periods.length ? (
        <Periods>
          {periods.map((period) => (
            <PeriodButton key={period.id} type="button" active={period.id === selectedId} onClick={() => setSelectedId(period.id)}>
              {monthName(period.month)} {period.year} · {period.status === 'FINALIZED' ? 'Finalized' : 'Draft'} · {period.payslipCount}
            </PeriodButton>
          ))}
        </Periods>
      ) : null}

      {periodQuery.isPending && selectedId ? <Loader label="Loading payslips" /> : null}
      {periodQuery.isError ? <FormError>{periodQuery.error.message || 'Could not load the period'}</FormError> : null}
      {detail ? (
        <>
          <Status>
            {monthName(detail.period.month)} {detail.period.year} is {detail.period.status === 'FINALIZED' ? 'finalized' : 'a draft'}. Amounts are decimal strings.
          </Status>
          <DataTable
            columns={[
              {
                key: 'employee',
                header: 'Employee',
                sortValue: (payslip) => `${payslip.employee.employeeId} ${payslip.employee.firstName} ${payslip.employee.lastName}`,
                render: (payslip) => <Name>{payslip.employee.employeeId} · {payslip.employee.firstName} {payslip.employee.lastName}</Name>,
              },
              { key: 'base', header: 'Base', sortValue: (payslip) => Number(payslip.baseAmount), render: (payslip) => `${payslip.currencyCode} ${payslip.baseAmount}` },
              { key: 'days', header: 'Payable days', sortValue: (payslip) => Number(payslip.payableDays), render: (payslip) => `${payslip.payableDays} / ${payslip.workingDays}` },
              { key: 'extra', header: 'Extra days', sortValue: (payslip) => Number(payslip.extraDays ?? 0), render: (payslip) => String(payslip.extraDays ?? 0) },
              { key: 'unpaid', header: 'Unpaid', sortValue: (payslip) => Number(payslip.unpaidDays), render: (payslip) => String(payslip.unpaidDays) },
              { key: 'net', header: 'Net', sortValue: (payslip) => Number(payslip.netAmount), render: (payslip) => `${payslip.currencyCode} ${payslip.netAmount}` },
            ]}
            rows={payslips}
            getRowKey={(payslip) => payslip.id}
            emptyLabel="No payslips in this period."
            minWidth="860px"
          />
          {canManage && draft ? (
            <Actions>
              <Button type="button" variant="secondary" onClick={() => run(() => recalculateMutation.mutateAsync())} disabled={recalculateMutation.isPending}>
                {recalculateMutation.isPending ? 'Recalculating' : 'Recalculate'}
              </Button>
              <Button type="button" onClick={() => run(() => finalizeMutation.mutateAsync())} disabled={finalizeMutation.isPending}>
                {finalizeMutation.isPending ? 'Finalizing' : 'Finalize'}
              </Button>
            </Actions>
          ) : null}
        </>
      ) : null}
    </Page>
  )
}
