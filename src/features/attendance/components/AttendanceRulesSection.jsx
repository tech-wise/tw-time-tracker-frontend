import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Loader from '../../../components/common/Loader'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { useAuth } from '../../auth/hooks/useAuth'
import { hasPermission, isAdminRole } from '../../auth/permissions'
import AttendanceRulesForm from './AttendanceRulesForm'
import {
  fieldErrors,
  getMachineAttendanceRules,
  patchMachineAttendanceRules,
  saveErrorMessage,
} from '../services/attendanceRulesApi'

export default function AttendanceRulesSection() {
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
      queryClient.invalidateQueries({ queryKey: ['attendance', 'dashboard', 'summary'] })
      setServerError('')
      setFieldMessages({})
      dispatch.success(result.message || 'Updated successfully.')
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        const message = saveErrorMessage(error)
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

  return (
    <>
      <h2>Attendance rules</h2>
      <p>Biometric day rules and dashboard punctuality cutoff. Repeat scans are handled on the K50 device. CEO and administrators can edit.</p>
      {rulesQuery.isPending ? <Loader label="Loading attendance rules" compact /> : null}
      {rulesQuery.isError ? <p>Could not load attendance rules.</p> : null}
      {rulesQuery.data ? (
        <AttendanceRulesForm
          rules={rulesQuery.data}
          canEdit={canEdit}
          submitting={saveMutation.isPending}
          serverError={serverError}
          fieldMessages={fieldMessages}
          onSubmit={(body) => saveMutation.mutate(body)}
        />
      ) : null}
    </>
  )
}
