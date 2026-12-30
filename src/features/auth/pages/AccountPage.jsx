import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import { styled } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import Button from '../../../components/common/Button'
import Loader from '../../../components/common/Loader'
import { useDispatchDialog } from '../../../components/common/DispatchDialog/useDispatchDialog'
import Icon from '../../../components/common/Icon'
import Input from '../../../components/common/Input'
import Modal from '../../../components/common/Modal'
import { ApiError } from '../../../services/api/api-client'
import { queryKeys } from '../../../services/api/queryKeys'
import { tokens } from '../../../theme'
import { useColorMode } from '../../../contexts/ColorModeContext'
import AttendanceRulesSection from '../../attendance/components/AttendanceRulesSection'
import { formatIsoDate } from '../../attendance/format'
import { EmployeeAvatar } from '../../employees/components/EmployeeName'
import { statusLabel } from '../../employees/labels'
import { useAuth } from '../hooks/useAuth'
import { hasPermission, isAdminRole } from '../permissions'
import {
  deleteOwnAvatar,
  fieldErrors,
  getProfile,
  listTrustedDevices,
  replacePassword,
  revokeTrustedDevice,
  uploadOwnAvatar,
} from '../services/authService'
import { validateNewPassword } from '../validations/resetPasswordSchema'
import PasswordVisibilityToggle from '../components/PasswordVisibilityToggle'

function formatWhen(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

const Page = styled('section', {
  shouldForwardProp: (prop) => prop !== 'single',
})(({ single }) => ({
  display: 'grid',
  gridTemplateColumns: single ? 'minmax(0, 640px)' : 'minmax(0, 1fr) minmax(0, 1fr)',
  gap: 18,
  alignItems: 'stretch',
  '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
}))

const Card = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: tokens.fieldGap,
  height: '100%',
  padding: 20,
  border: `1px solid ${tokens.border}`,
  borderRadius: 16,
  background: tokens.surface,
  boxShadow: tokens.shadowSm,
  '& h2': { margin: 0, fontSize: 18, fontWeight: 650, letterSpacing: '-0.03em' },
  '& > p': { margin: 0, color: tokens.textSecondary, fontSize: 13, lineHeight: 1.5 },
})

const Wide = styled(Card)({
  gridColumn: '1 / -1',
  height: 'auto',
})

const Notice = styled('p')({
  color: tokens.brandForeground,
  fontSize: 13,
  fontWeight: 600,
})

const FormError = styled('p')({
  color: tokens.redForeground,
  fontSize: 13,
})

const Empty = styled('p')({
  color: tokens.textSecondary,
  fontSize: 13,
  lineHeight: 1.5,
})

const Devices = styled('ul')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: 'none',
  '& li': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    background: tokens.brandSoft,
  },
  '& strong, & span': { display: 'block' },
  '& span': { marginTop: 2, color: tokens.textSecondary, fontSize: 12 },
})

const DeleteIconButton = styled('button')({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: 32,
  height: 32,
  margin: 0,
  padding: 0,
  border: 0,
  borderRadius: 8,
  background: 'transparent',
  color: tokens.redForeground,
  cursor: 'pointer',
  lineHeight: 0,
  '&:hover': { background: tokens.redSoft },
  '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  '& svg': { fontSize: 20 },
})

const Confirm = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
  '& p': { margin: 0, color: tokens.textSecondary, fontSize: 14, lineHeight: 1.5 },
  '& strong': { color: tokens.text, fontWeight: 650 },
})

const ConfirmActions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
})

const AppearanceControl = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 16,
  '& strong': { display: 'block', fontSize: 14, fontWeight: 650 },
  '& span': { display: 'block', marginTop: 2, color: tokens.textSecondary, fontSize: 13 },
})

const ModeButton = styled('button')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  flex: 'none',
  padding: '8px 12px',
  border: `1px solid ${tokens.border}`,
  borderRadius: 10,
  background: tokens.brandSoft,
  color: theme.palette.text.primary,
  font: 'inherit',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  '& svg': { fontSize: 18 },
}))

export default function AccountPage() {
  const { user, refreshUser } = useAuth()
  const { mode, toggleMode } = useColorMode()
  const dispatch = useDispatchDialog()
  const queryClient = useQueryClient()
  const [values, setValues] = useState({ currentPassword: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [visible, setVisible] = useState({ currentPassword: false, password: false, confirmPassword: false })
  const [removingDevice, setRemovingDevice] = useState(null)
  const [revokeError, setRevokeError] = useState('')
  const devicesQuery = useQuery({
    queryKey: queryKeys.trustedDevices,
    queryFn: listTrustedDevices,
    enabled: Boolean(user) && !user.mustChangePassword,
  })
  const passwordMutation = useMutation({ mutationFn: replacePassword })
  const revokeMutation = useMutation({
    mutationFn: revokeTrustedDevice,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.trustedDevices })
      setRemovingDevice(null)
      setRevokeError('')
      if (result?.message) dispatch.success(result.message)
    },
  })
  const devices = devicesQuery.data ?? []
  const devicesError = devicesQuery.error?.message || ''
  const canViewAttendanceRules = isAdminRole(user) && hasPermission(user, 'attendance.read')

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined, form: undefined }))
    setNotice('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateNewPassword(values)
    if (!values.currentPassword) nextErrors.currentPassword = 'Current password is required'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      const result = await passwordMutation.mutateAsync({ currentPassword: values.currentPassword, password: values.password })
      await refreshUser()
      setValues({ currentPassword: '', password: '', confirmPassword: '' })
      setNotice(result.message || 'Password updated.')
      dispatch.success(result.message || 'Password updated.')
    } catch (error) {
      const fields = error instanceof ApiError ? fieldErrors(error) : {}
      setErrors({
        ...fields,
        currentPassword: fields.currentPassword,
        form: Object.keys(fields).length > 0 ? undefined : error.message || 'Could not update the password',
      })
    }
  }

  function openRevoke(device) {
    setRevokeError('')
    revokeMutation.reset()
    setRemovingDevice(device)
  }

  async function confirmRevoke() {
    if (!removingDevice) return
    setRevokeError('')
    try {
      await revokeMutation.mutateAsync(removingDevice.id)
    } catch (error) {
      setRevokeError(error.message || 'Could not remove the trusted device')
      dispatch.error(error.message || 'Could not remove the trusted device')
    }
  }

  return (
    <Page single={Boolean(user?.mustChangePassword)}>
      {user?.mustChangePassword ? null : <ProfileCard />}
      <Card as="form" onSubmit={handleSubmit} noValidate>
        <h2>{user?.mustChangePassword ? 'Choose a new password' : 'Update password'}</h2>
        <p>
          {user?.mustChangePassword
            ? 'This account needs a new password before the rest of Time Tracker opens.'
            : 'Replace the password for this signed-in account.'}
        </p>
        {notice ? <Notice>{notice}</Notice> : null}
        {errors.form ? <FormError>{errors.form}</FormError> : null}
        <Input
          id="current-password"
          name="currentPassword"
          type={visible.currentPassword ? 'text' : 'password'}
          label="Current password"
          autoComplete="current-password"
          value={values.currentPassword}
          onChange={handleChange}
          error={errors.currentPassword}
          icon={<Icon name="lock" size={16} />}
          trailing={
            <PasswordVisibilityToggle visible={visible.currentPassword} label="current password" onClick={() => setVisible((current) => ({ ...current, currentPassword: !current.currentPassword }))} />
          }
        />
        <Input
          id="account-password"
          name="password"
          type={visible.password ? 'text' : 'password'}
          label="New password"
          placeholder="At least 12 characters"
          autoComplete="new-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          icon={<Icon name="lock" size={16} />}
          trailing={
            <PasswordVisibilityToggle visible={visible.password} label="new password" onClick={() => setVisible((current) => ({ ...current, password: !current.password }))} />
          }
        />
        <Input
          id="account-confirm"
          name="confirmPassword"
          type={visible.confirmPassword ? 'text' : 'password'}
          label="Confirm password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          icon={<Icon name="lock" size={16} />}
          trailing={
            <PasswordVisibilityToggle visible={visible.confirmPassword} label="confirm password" onClick={() => setVisible((current) => ({ ...current, confirmPassword: !current.confirmPassword }))} />
          }
        />
        <Submit>
          <Button type="submit" disabled={passwordMutation.isPending}>
            {passwordMutation.isPending ? 'Updating' : 'Update password'}
          </Button>
        </Submit>
      </Card>

      {user?.mustChangePassword || !canViewAttendanceRules ? null : (
        <Wide>
          <AttendanceRulesSection />
        </Wide>
      )}

      {user?.mustChangePassword ? null : (
        <Wide>
          <h2>Appearance</h2>
          <AppearanceControl>
            <div>
              <strong>Dark mode</strong>
              <span>Choose a light or dark color theme for the app.</span>
            </div>
            <ModeButton
              type="button"
              role="switch"
              aria-label="Dark mode"
              aria-checked={mode === 'dark'}
              onClick={toggleMode}
            >
              {mode === 'dark' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
              {mode === 'dark' ? 'On' : 'Off'}
            </ModeButton>
          </AppearanceControl>
        </Wide>
      )}

      {user?.mustChangePassword ? null : (
        <Wide>
          <h2>Trusted devices</h2>
          <p>These browsers can sign in with the password and skip the email code. Signing out keeps this trust.</p>
          {devicesError ? <FormError>{devicesError}</FormError> : null}
          {devicesQuery.isPending ? <Loader label="Loading trusted devices" compact /> : null}
          {devicesQuery.isSuccess && devices.length === 0 ? <Empty>No trusted devices yet.</Empty> : null}
          <Devices>
            {devices.map((device) => (
              <li key={device.id}>
                <div>
                  <strong>{device.label || 'Trusted browser'}</strong>
                  <span>Last used {formatWhen(device.lastSeenAt)} · expires {formatWhen(device.expiresAt)}</span>
                </div>
                <DeleteIconButton
                  type="button"
                  aria-label={`Remove ${device.label || 'trusted browser'}`}
                  onClick={() => openRevoke(device)}
                  disabled={revokeMutation.isPending}
                >
                  <DeleteOutlinedIcon fontSize="inherit" />
                </DeleteIconButton>
              </li>
            ))}
          </Devices>
        </Wide>
      )}

      <Modal
        open={Boolean(removingDevice)}
        title="Remove trusted device"
        onClose={() => {
          if (revokeMutation.isPending) return
          setRemovingDevice(null)
          setRevokeError('')
        }}
      >
        {removingDevice ? (
          <Confirm>
            <p>
              Remove <strong>{removingDevice.label || 'this trusted browser'}</strong>? The next sign-in from that
              browser will need the email code again.
            </p>
            {revokeError ? <FormError>{revokeError}</FormError> : null}
            <ConfirmActions>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setRemovingDevice(null)
                  setRevokeError('')
                }}
                disabled={revokeMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="button" variant="danger" onClick={confirmRevoke} disabled={revokeMutation.isPending}>
                {revokeMutation.isPending ? 'Removing' : 'Remove'}
              </Button>
            </ConfirmActions>
          </Confirm>
        ) : null}
      </Modal>
    </Page>
  )
}

const Portrait = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 16,
})

const AvatarWrap = styled('div')({
  position: 'relative',
  flex: 'none',
  width: 72,
  height: 72,
})

const HiddenFile = styled('input')({
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
})

const EditPhoto = styled('button')({
  position: 'absolute',
  right: -2,
  bottom: -2,
  display: 'grid',
  placeItems: 'center',
  width: 26,
  height: 26,
  margin: 0,
  padding: 0,
  border: `2px solid ${tokens.surface}`,
  borderRadius: '50%',
  background: tokens.brand,
  color: '#fff',
  cursor: 'pointer',
  lineHeight: 0,
  '&:hover': { background: tokens.brandDeep },
  '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  '& svg': { fontSize: 14 },
})

const Identity = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 3,
  minWidth: 0,
  '& strong': { color: tokens.text, fontSize: 18, fontWeight: 650, letterSpacing: '-0.02em' },
  '& span': { color: tokens.textSecondary, fontSize: 13, lineHeight: 1.4 },
})

const Facts = styled('dl')({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '14px 18px',
  margin: '4px 0 0',
  '& div': { display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 },
  '& dt': { color: tokens.textMuted, fontSize: 12 },
  '& dd': {
    margin: 0,
    color: tokens.text,
    fontSize: 14,
    fontWeight: 600,
    overflowWrap: 'anywhere',
  },
  '@media (max-width: 560px)': { gridTemplateColumns: '1fr' },
})

const Submit = styled('div')({
  marginTop: 'auto',
  paddingTop: 4,
})

const FileRow = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 10,
  marginTop: 'auto',
  paddingTop: 4,
  '& p': { margin: 0, width: '100%', color: tokens.textMuted, fontSize: 12 },
})

function avatarErrorMessage(caught, fallback) {
  if (caught instanceof ApiError) {
    const fields = fieldErrors(caught)
    return fields.avatar || caught.message || fallback
  }
  return caught?.message || fallback
}

function ProfileCard() {
  const dispatch = useDispatchDialog()
  const queryClient = useQueryClient()
  const profileQuery = useQuery({ queryKey: queryKeys.profile, queryFn: getProfile })
  const profile = profileQuery.data
  const uploadMutation = useMutation({ mutationFn: uploadOwnAvatar })
  const deleteMutation = useMutation({ mutationFn: deleteOwnAvatar })
  const fileInputRef = useRef(null)

  async function refresh(message) {
    await queryClient.invalidateQueries({ queryKey: queryKeys.profile })
    if (message) dispatch.success(message)
  }

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      dispatch.error('Use a JPEG, PNG, or WebP image up to 2MB')
      return
    }
    try {
      const result = await uploadMutation.mutateAsync(file)
      await refresh(result.message || 'Updated successfully.')
    } catch (caught) {
      dispatch.error(avatarErrorMessage(caught, 'Could not update the avatar'))
    }
  }

  async function handleRemove() {
    try {
      const result = await deleteMutation.mutateAsync()
      await refresh(result.message || 'Deletion successful.')
    } catch (caught) {
      dispatch.error(avatarErrorMessage(caught, 'Could not remove the avatar'))
    }
  }

  return (
    <Card>
      <h2>Profile</h2>
      {profileQuery.isPending ? <Loader label="Loading profile" compact /> : null}
      {profileQuery.isError ? <FormError>{profileQuery.error.message || 'Could not load the profile'}</FormError> : null}
      {profile ? (
        <>
          <Portrait>
            <AvatarWrap>
              <EmployeeAvatar employee={profile} size={72} />
              <HiddenFile
                ref={fileInputRef}
                id="own-avatar"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadMutation.isPending}
                onChange={handleFile}
              />
              <EditPhoto
                type="button"
                aria-label="Change profile photo"
                disabled={uploadMutation.isPending}
                onClick={() => fileInputRef.current?.click()}
              >
                <EditOutlinedIcon />
              </EditPhoto>
            </AvatarWrap>
            <Identity>
              <strong>
                {profile.firstName} {profile.lastName}
              </strong>
              <span>
                {profile.employeeId}
                {profile.designation ? ` · ${profile.designation}` : ''}
              </span>
              <span>{profile.email}</span>
            </Identity>
          </Portrait>
          <Facts>
            <div>
              <dt>Department</dt>
              <dd>{profile.department?.name || '—'}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{statusLabel(profile.employmentStatus) || '—'}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{profile.phoneNumber || '—'}</dd>
            </div>
            <div>
              <dt>Joined</dt>
              <dd>{formatIsoDate(profile.joiningDate) || '—'}</dd>
            </div>
          </Facts>
          <FileRow>
            {profile.avatarUrl ? (
              <Button type="button" variant="secondary" onClick={handleRemove} disabled={deleteMutation.isPending}>
                {deleteMutation.isPending ? 'Removing' : 'Remove photo'}
              </Button>
            ) : null}
          </FileRow>
        </>
      ) : null}
    </Card>
  )
}
