const CODE = /^[A-Z0-9]{1,20}$/

export function toDepartmentPayload(values) {
  return {
    code: values.code.trim().toUpperCase(),
    name: values.name.trim(),
  }
}

export function validateDepartment(values) {
  const { code, name } = toDepartmentPayload(values)
  const errors = {}

  if (!CODE.test(code)) {
    errors.code = 'Code must be 1 to 20 letters or digits'
  }
  if (!name) {
    errors.name = 'Name is required'
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer'
  }

  return errors
}
