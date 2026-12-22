import { styled } from '@mui/material/styles'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import Button from '../../../components/common/Button'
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

function validate(values, { creating, file, today }) {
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
    values.emergencyContactEmployeeCode.trim()
  if (hasEmergency) {
    if (!values.emergencyFirstName.trim()) errors.emergencyFirstName = 'First name is required'
    if (!values.emergencyLastName.trim()) errors.emergencyLastName = 'Last name is required'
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
  if (file) {
    if (!AVATAR_TYPES.includes(file.type)) errors.avatar = 'Use a JPEG, PNG, or WebP image'
    else if (file.size > MAX_AVATAR_BYTES) errors.avatar = 'Image must be 2MB or smaller'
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
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values, { creating, file, today })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit(values, file)
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      {creating ? null : <p>The employee ID stays the same. Change employment status from the employee record.</p>}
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
          disabled={!creating}
          autoComplete="off"
          maxLength={20}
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
      <Grid>
        <Input
          id="employee-joining"
          name="joiningDate"
          label="Joining date"
          type="date"
          value={values.joiningDate}
          onChange={change}
          error={errors.joiningDate}
        />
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
        <Input id="employee-first" name="firstName" label="First name" value={values.firstName} onChange={change} error={errors.firstName} maxLength={100} autoComplete="off" />
        <Input id="employee-last" name="lastName" label="Last name" value={values.lastName} onChange={change} error={errors.lastName} maxLength={100} autoComplete="off" />
      </Grid>
      <Input id="employee-email" name="email" label="Email" type="email" value={values.email} onChange={change} error={errors.email} maxLength={254} autoComplete="off" />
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
      <p>Emergency contact (optional)</p>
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
      <FileField>
        <label htmlFor="employee-avatar">Avatar</label>
        <FilePicker
          id="employee-avatar"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null)
            setErrors((current) => ({ ...current, avatar: undefined }))
          }}
        />
        {errors.avatar ? <ErrorText>{errors.avatar}</ErrorText> : null}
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
