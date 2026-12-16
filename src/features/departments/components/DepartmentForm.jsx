import { useState } from 'react'
import Button from '../../../components/common/Button'
import Input from '../../../components/common/Input'
import { toDepartmentPayload, validateDepartment } from '../validations/departmentSchema'
import styles from './DepartmentForm.module.css'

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
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <p>{department ? 'Change the code or the name.' : 'Add a department with a short code and a name.'}</p>
      {serverError ? <p className={styles.formError}>{serverError}</p> : null}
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
      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving' : department ? 'Save changes' : 'Add department'}
        </Button>
      </div>
    </form>
  )
}
