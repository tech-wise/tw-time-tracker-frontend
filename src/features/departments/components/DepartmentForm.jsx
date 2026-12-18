import { styled } from '@mui/material/styles'
import { useState } from 'react'
import Button from '../../../components/common/Button'
import Input from '../../../components/common/Input'
import { tokens } from '../../../theme'
import { toDepartmentPayload, validateDepartment } from '../validations/departmentSchema'

const Form = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.fieldGap,
  maxWidth: 420,
  '& p': { color: tokens.textSecondary, fontSize: 13, lineHeight: 1.5 },
})

const FormError = styled('p')({
  color: tokens.redForeground,
  fontSize: 13,
})

const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
})

export default function DepartmentForm({ department, submitting, serverError, onSubmit, onCancel }) {
  const [values, setValues] = useState({
    code: department?.code ?? '',
    name: department?.name ?? '',
  })
  const [errors, setErrors] = useState({})

  function handleChange(event) {
    const { name, value } = event.target
    const nextValue = name === 'code' ? value.toUpperCase() : value
    setValues((current) => ({ ...current, [name]: nextValue }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateDepartment(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit(toDepartmentPayload(values))
  }

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <p>{department ? 'Change the code or the name.' : 'Add a department with a short code and a name.'}</p>
      {serverError ? <FormError>{serverError}</FormError> : null}
      <Input
        id="department-code"
        name="code"
        label="Code"
        value={values.code}
        onChange={handleChange}
        error={errors.code}
        maxLength={20}
        autoComplete="off"
        autoCapitalize="characters"
        placeholder="TE"
      />
      <Input
        id="department-name"
        name="name"
        label="Name"
        value={values.name}
        onChange={handleChange}
        error={errors.name}
        maxLength={100}
        autoComplete="off"
        placeholder="Engineering"
      />
      <Actions>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving' : department ? 'Save changes' : 'Add department'}
        </Button>
      </Actions>
    </Form>
  )
}
