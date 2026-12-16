import InputBase from '@mui/material/InputBase'
import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

const Field = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
})

const LabelRow = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  '& label': { fontSize: 13, fontWeight: 600, color: '#374151' },
  '& a': {
    position: 'relative',
    zIndex: 1,
    color: tokens.brand,
    fontSize: 13,
    fontWeight: 600,
    lineHeight: 1.2,
    textDecoration: 'none',
    padding: '4px 0',
  },
})

const Control = styled('div', {
  shouldForwardProp: (prop) => prop !== 'invalid',
})(({ invalid }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  minHeight: 42,
  padding: '0 12px',
  background: '#fff',
  border: `1px solid ${invalid ? tokens.red : '#e5e7eb'}`,
  borderRadius: 12,
  '&:focus-within': { borderColor: invalid ? tokens.red : tokens.brand },
}))

const IconSlot = styled('span')({
  display: 'grid',
  placeItems: 'center',
  color: tokens.textMuted,
})

const FieldInput = styled(InputBase)({
  flex: 1,
  minWidth: 0,
  '& .MuiInputBase-input': {
    width: '100%',
    minWidth: 0,
    border: 0,
    outline: 'none',
    padding: '10px 0',
    background: '#fff',
    '&::placeholder': { color: '#b0b6c0', opacity: 1 },
    '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus, &:-webkit-autofill:active': {
      WebkitTextFillColor: tokens.text,
      caretColor: tokens.text,
      boxShadow: '0 0 0 1000px #fff inset',
      transition: 'background-color 9999s ease-out',
    },
    '&:autofill': { background: '#fff', boxShadow: '0 0 0 1000px #fff inset' },
  },
})

const ErrorText = styled('p')({
  fontSize: 12,
  color: tokens.red,
})

export default function Input({
  id,
  label,
  labelAction = null,
  error,
  icon = null,
  trailing = null,
  className = '',
  ...props
}) {
  return (
    <Field className={className}>
      {label || labelAction ? (
        <LabelRow>
          {label ? <label htmlFor={id}>{label}</label> : <span />}
          {labelAction}
        </LabelRow>
      ) : null}
      <Control invalid={Boolean(error)}>
        {icon ? <IconSlot>{icon}</IconSlot> : null}
        <FieldInput
          id={id}
          error={Boolean(error)}
          name={props.name}
          type={props.type}
          value={props.value}
          onChange={props.onChange}
          placeholder={props.placeholder}
          autoComplete={props.autoComplete}
          disabled={props.disabled}
          required={props.required}
          autoFocus={props.autoFocus}
          inputProps={{
            'aria-invalid': Boolean(error),
            maxLength: props.maxLength,
            inputMode: props.inputMode,
            autoCapitalize: props.autoCapitalize,
            readOnly: props.readOnly,
          }}
        />
        {trailing}
      </Control>
      {error ? <ErrorText>{error}</ErrorText> : null}
    </Field>
  )
}
