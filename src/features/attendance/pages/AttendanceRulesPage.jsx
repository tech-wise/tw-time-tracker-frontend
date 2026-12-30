import { styled } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Loader from '../../../components/common/Loader'
import RefreshButton from '../../../components/common/RefreshButton'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { useAuth } from '../../auth/hooks/useAuth'
import { hasPermission, isAdminRole } from '../../auth/permissions'
import AttendanceRulesForm from '../components/AttendanceRulesForm'
import {
  fieldErrors,
  getMachineAttendanceRules,
  patchMachineAttendanceRules,
} from '../services/attendanceRulesApi'

const Page = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
  maxWidth: 720,
})

const Header = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: tokens.fieldGap,
  flexWrap: 'wrap',
  '& h1': { margin: 0, fontSize: 22, fontWeight: 650, letterSpacing: '-0.03em' },
  '& p': { margin: '4px 0 0', color: tokens.textSecondary, fontSize: 13 },
})

const Card = styled('section')({
  padding: 20,
  border: `1px solid ${tokens.border}`,
  borderRadius: 16,
  background: tokens.surface,
  boxShadow: tokens.shadowSm,
})

export default function AttendanceRulesPage() {
  const { user } = useAuth()
  const dispatch = useDispatchDialog()
  const canEdit = isAdminRole(user) && hasPermission(user, 'attendance.manage')
  const queryClient = useQueryClient()
  const [serverError, setServerError] = useState('')
  const [fieldMessages, setFieldMessages] = useState({})

  const rulesQuery = useQuery({
    queryKey: queryKeys.attendanceMachineRules,
    queryFn: getMachineAttendanceRules,
    enabled: hasPermission(user, 'attendance.read'),
  })

  const saveMutation = useMutation({
    mutationFn: patchMachineAttendanceRules,
    onSuccess: (result) => {
      queryClient.setQueryData(queryKeys.attendanceMachineRules, result.data)
      setServerError('')
      setFieldMessages({})
      dispatch.success(result.message || 'Updated successfully.')
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        const message = error.message || 'Could not save attendance rules.'
        setServerError(message)
        setFieldMessages(fieldErrors(error))
        dispatch.error(message)
        return
      }
      const message = 'Could not save attendance rules.'
      setServerError(message)
      dispatch.error(message)
    },
  })

  if (rulesQuery.isLoading) {
    return <Loader label="Loading attendance rules" />
  }

  if (rulesQuery.isError) {
    return <p>Could not load attendance rules.</p>
  }

  return (
    <Page>
      <Header>
        <div>
          <h1>Attendance rules</h1>
          <p>Biometric day rules and dashboard punctuality cutoff. Repeat scans are handled on the K50 device. CEO and administrators can edit.</p>
        </div>
        <RefreshButton onClick={() => rulesQuery.refetch()} loading={rulesQuery.isFetching} />
      </Header>
      <Card>
        <AttendanceRulesForm
          rules={rulesQuery.data}
          canEdit={canEdit}
          submitting={saveMutation.isPending}
          serverError={serverError}
          fieldMessages={fieldMessages}
          onSubmit={(body) => saveMutation.mutate(body)}
        />
      </Card>
    </Page>
  )
}