import { styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import Button from '../../../components/common/Button'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import FilePicker from '../../../components/common/FilePicker'
import Input from '../../../components/common/Input'
import Select from '../../../components/common/Select'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { todayInZone } from '../../attendance/format'
import { startingStatuses, statusLabel } from '../labels'
import { getNextEmployeeId } from '../services/employeeApi'

const MAX_AVATAR_BYTES = 2 * 1024 * 1024
const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const AVATAR_ERROR = 'Use a JPEG, PNG, or WebP image up to 2MB'

function avatarFileError(file) {
  if (!file) return ''
  if (!AVATAR_TYPES.includes(file.type) || file.size > MAX_AVATAR_BYTES) return AVATAR_ERROR
  return ''
}

function validate(values, { creating, today }) {
  const errors = {}
  if (creating) {
    const employeeId = values.employeeId.trim().toUpperCase()
    if (!/^[A-Z0-9]{3,20}$/.test(employeeId)) errors.employeeId = 'Use 3 to 20 letters or digits'
    if (!values.employmentStatus) errors.employmentStatus = 'Status is required'
  }
  if (!values.firstName.trim()) errors.firstName = 'First name is required'
  else if (values.firstName.trim().length > 100) errors.firstName = 'First name must be 100 characters or fewer'
  if (!values.lastName.trim()) errors.lastName = 'Last name is required'
  else if (values.lastName.trim().length > 100) errors.lastName = 'Last name must be 100 characters or fewer'
  if (!values.email.trim()) errors.email = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email'
  if (!values.departmentId) errors.departmentId = 'Department is required'
  if (!values.joiningDate) errors.joiningDate = 'Joining date is required'
  else if (values.joiningDate > today) errors.joiningDate = 'Joining date cannot be in the future'
  if (values.phoneNumber.trim() && !/^\+?[0-9]{7,15}$/.test(values.phoneNumber.trim())) {
    errors.phoneNumber = 'Use 7 to 15 digits, with an optional leading +'
  }
  if (!values.designation.trim()) errors.designation = 'Designation is required'
  else if (values.designation.trim().length > 100) errors.designation = 'Designation must be 100 characters or fewer'
  const hasEmergency =
    values.emergencyFirstName.trim() ||
    values.emergencyLastName.trim() ||
    values.emergencyPhoneNumber.trim() ||
    values.emergencyContactEmployeeCode.trim() ||
    values.emergencyRelationship.trim()
  if (hasEmergency) {
    if (!values.emergencyFirstName.trim() && !values.emergencyLastName.trim() && !values.emergencyRelationship.trim()) {
      errors.emergencyRelationship = 'Enter a name or a relationship'
    }
    if (!values.emergencyPhoneNumber.trim()) errors.emergencyPhoneNumber = 'Phone is required'
    else if (!/^\+?[0-9]{7,15}$/.test(values.emergencyPhoneNumber.trim())) {
      errors.emergencyPhoneNumber = 'Use 7 to 15 digits, with an optional leading +'
    }
    if (
      values.emergencyContactEmployeeCode.trim() &&
      !/^[A-Z0-9]{3,20}$/i.test(values.emergencyContactEmployeeCode.trim())
    ) {
      errors.emergencyContactEmployeeCode = 'Use 3 to 20 letters or digits'
    }
  }
  return errors
}

const Form = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.fieldGap,
  '& > p': { margin: 0, color: tokens.textSecondary, fontSize: 13, lineHeight: 1.5 },
})

const Grid = styled('div')({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: tokens.fieldGap,
  '@media (max-width: 640px)': { gridTemplateColumns: '1fr' },
})

const SectionTitle = styled('h3')({
  margin: '8px 0 0',
  color: tokens.text,
  fontSize: 16,
  fontWeight: 650,
})

const Check = styled('label')({
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  padding: '10px 12px',
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  background: tokens.surface,
  '& input': { marginTop: 3 },
  '& strong': { display: 'block', fontSize: 13, color: tokens.text },
  '& span': { display: 'block', marginTop: 2, color: tokens.textSecondary, fontSize: 12, lineHeight: 1.4 },
})

const FileField = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  '& label': { fontSize: 13, fontWeight: 600, color: tokens.textSecondary },
})

const ErrorText = styled('p')({
  margin: 0,
  fontSize: 12,
  color: tokens.redForeground,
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

export default function EmployeeForm({ employee, departments, departmentsReady = true, submitting, serverError, onSubmit, onCancel }) {
  const dispatch = useDispatchDialog()
  const creating = !employee
  const today = todayInZone()
  const [values, setValues] = useState({
    employeeId: employee?.employeeId ?? '',
    firstName: employee?.firstName ?? '',
    lastName: employee?.lastName ?? '',
    email: employee?.email ?? '',
    departmentId: employee?.department?.id ?? '',
    joiningDate: employee?.joiningDate ?? '',
    employmentStatus: employee?.employmentStatus ?? 'PROBATION',
    phoneNumber: employee?.phoneNumber ?? '',
    designation: employee?.designation ?? '',
    isAdmin: false,
    emergencyFirstName: employee?.emergencyContact?.firstName ?? '',
    emergencyLastName: employee?.emergencyContact?.lastName ?? '',
    emergencyPhoneNumber: employee?.emergencyContact?.phoneNumber ?? '',
    emergencyContactEmployeeCode: employee?.emergencyContact?.contactEmployeeCode ?? '',
    emergencyRelationship: employee?.emergencyContact?.relationship ?? '',
  })
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [employeeIdTouched, setEmployeeIdTouched] = useState(false)
  const canSuggestId = creating && Boolean(values.departmentId && values.joiningDate)
  const nextIdQuery = useQuery({
    queryKey: queryKeys.employeeNextId(values.departmentId, values.joiningDate),
    queryFn: () => getNextEmployeeId({ departmentId: values.departmentId, joiningDate: values.joiningDate }),
    enabled: canSuggestId,
  })

  useEffect(() => {
    if (!creating || employeeIdTouched || !nextIdQuery.data) return
    setValues((current) => (current.employeeId === nextIdQuery.data ? current : { ...current, employeeId: nextIdQuery.data }))
    setErrors((current) => ({ ...current, employeeId: undefined }))
  }, [creating, employeeIdTouched, nextIdQuery.data])

  function change(event) {
    const { name, value, type, checked } = event.target
    if (name === 'employeeId') setEmployeeIdTouched(value.trim() !== '')
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setErrors((current) => ({
      ...current,
      [name]: undefined,
      ...(name.startsWith('emergency') ? { emergencyRelationship: undefined } : {}),
    }))
  }

  function handleAvatarChange(event) {
    const nextFile = event.target.files?.[0] ?? null
    const message = avatarFileError(nextFile)
    if (message) {
      event.target.value = ''
      setFile(null)
      dispatch.error(message)
      return
    }
    setFile(nextFile)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values, { creating, today })
    setErrors(nextErrors)
    const message = avatarFileError(file)
    if (message) {
      setFile(null)
      dispatch.error(message)
      return
    }
    if (Object.keys(nextErrors).length > 0) return
    onSubmit(values, file)
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      {creating && departmentsReady && departments.length === 0 ? <FormError>Departments are unavailable for this account, so a new employee cannot be saved yet.</FormError> : null}
      {serverError ? <FormError>{serverError}</FormError> : null}
      <Grid>
        <Input
          id="employee-id"
          name="employeeId"
          label="Employee ID"
          value={values.employeeId}
          onChange={change}
          error={errors.employeeId}
          hint={creating && nextIdQuery.isError ? 'Could not generate an ID. Enter one yourself.' : undefined}
          disabled={!creating}
          autoComplete="off"
          maxLength={20}
          placeholder={creating && !canSuggestId ? 'Select department and joining date' : undefined}
        />
        <Input
          id="employee-joining"
          name="joiningDate"
          label="Joining date"
          type="date"
          value={values.joiningDate}
          onChange={change}
          error={errors.joiningDate}
          max={today}
        />
        <Input id="employee-first" name="firstName" label="First name" value={values.firstName} onChange={change} error={errors.firstName} maxLength={100} autoComplete="off" />
        <Input id="employee-last" name="lastName" label="Last name" value={values.lastName} onChange={change} error={errors.lastName} maxLength={100} autoComplete="off" />
      </Grid>
      <Input id="employee-email" name="email" label="Email" type="email" value={values.email} onChange={change} error={errors.email} maxLength={254} autoComplete="off" />
      <Select
        id="employee-department"
        label="Department"
        value={values.departmentId}
        onChange={(departmentId) => {
          setValues((current) => ({ ...current, departmentId }))
          setErrors((current) => ({ ...current, departmentId: undefined }))
        }}
        options={[{ value: '', label: 'Select a department' }, ...departments.map((department) => ({ value: department.id, label: department.name }))]}
      />
      {errors.departmentId ? <ErrorText>{errors.departmentId}</ErrorText> : null}
      {creating ? (
        <Select
          id="employee-status"
          label="Employment status"
          value={values.employmentStatus}
          onChange={(employmentStatus) => setValues((current) => ({ ...current, employmentStatus }))}
          options={startingStatuses.map((status) => ({ value: status, label: statusLabel(status) }))}
        />
      ) : null}
      <Grid>
        <Input
          id="employee-phone"
          name="phoneNumber"
          label="Phone"
          value={values.phoneNumber}
          onChange={change}
          error={errors.phoneNumber}
          placeholder="Optional"
          maxLength={16}
          autoComplete="off"
        />
        <Input
          id="employee-designation"
          name="designation"
          label="Designation"
          value={values.designation}
          onChange={change}
          error={errors.designation}
          placeholder="e.g. Software Engineer"
          maxLength={100}
          autoComplete="off"
          required
        />
      </Grid>
      <SectionTitle>Emergency contact (optional)</SectionTitle>
      <Grid>
        <Input
          id="employee-emergency-first"
          name="emergencyFirstName"
          label="Contact first name"
          value={values.emergencyFirstName}
          onChange={change}
          error={errors.emergencyFirstName}
          maxLength={100}
          autoComplete="off"
        />
        <Input
          id="employee-emergency-last"
          name="emergencyLastName"
          label="Contact last name"
          value={values.emergencyLastName}
          onChange={change}
          error={errors.emergencyLastName}
          maxLength={100}
          autoComplete="off"
        />
        <Input
          id="employee-emergency-phone"
          name="emergencyPhoneNumber"
          label="Contact phone"
          value={values.emergencyPhoneNumber}
          onChange={change}
          error={errors.emergencyPhoneNumber}
          maxLength={16}
          autoComplete="off"
        />
        <Input
          id="employee-emergency-code"
          name="emergencyContactEmployeeCode"
          label="Contact employee ID"
          value={values.emergencyContactEmployeeCode}
          onChange={change}
          error={errors.emergencyContactEmployeeCode}
          placeholder="Optional"
          maxLength={20}
          autoComplete="off"
        />
      </Grid>
      <Input
        id="employee-emergency-relationship"
        name="emergencyRelationship"
        label="Relationship"
        value={values.emergencyRelationship}
        onChange={change}
        error={errors.emergencyRelationship}
        placeholder="e.g. Home or Cousin"
        maxLength={20}
        autoComplete="off"
      />
      <FileField>
        <label htmlFor="employee-avatar">Avatar</label>
        <FilePicker
          id="employee-avatar"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleAvatarChange}
        />
      </FileField>
      {creating ? (
        <Check>
          <input id="employee-admin" name="isAdmin" type="checkbox" checked={values.isAdmin} onChange={change} />
          <span>
            <strong>Creates admin login</strong>
            <span>Sends a temporary password and creates an administrator account for this email.</span>
          </span>
        </Check>
      ) : null}
      <Actions>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving' : creating ? 'Add employee' : 'Save changes'}
        </Button>
      </Actions>
    </Form>
  )
}
