export function hasPermission(user, slug) {
  return (user?.permissions ?? []).some((permission) => permission === slug || permission?.slug === slug)
}
