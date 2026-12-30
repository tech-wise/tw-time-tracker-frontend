export function hasPermission(user, slug) {
  return (user?.permissions ?? []).some((permission) => permission === slug || permission?.slug === slug)
}

const ADMIN_ROLE_SLUGS = new Set(['CEO', 'ADMINISTRATOR'])

export function isAdminRole(user) {
  return ADMIN_ROLE_SLUGS.has(user?.roleSlug)
}
const OWN_COMMENT_DELETE_WINDOW_MS = 24 * 60 * 60 * 1000

export function canAddAttendanceComment(user) {
  return ADMIN_ROLE_SLUGS.has(user?.roleSlug)
}

export function canViewEmployeeNumber(user) {
  return ADMIN_ROLE_SLUGS.has(user?.roleSlug)
}

export function canDeleteAttendanceComment(user, comment, { canManage = false, now = Date.now() } = {}) {
  if (!canManage || !user) return false
  if (comment?.author?.id !== user.id) return true
  const createdAt = Date.parse(comment?.createdAt)
  if (!Number.isFinite(createdAt)) return false
  return now - createdAt < OWN_COMMENT_DELETE_WINDOW_MS
}
