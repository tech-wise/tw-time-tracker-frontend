export function nextSortDirection(currentKey, currentDirection, nextKey) {
  if (currentKey === nextKey) return currentDirection === 'asc' ? 'desc' : 'asc'
  return 'asc'
}

export function compareSortValues(left, right) {
  const leftEmpty = left == null || left === ''
  const rightEmpty = right == null || right === ''
  if (leftEmpty && rightEmpty) return 0
  if (leftEmpty) return 1
  if (rightEmpty) return -1
  if (typeof left === 'number' && typeof right === 'number') return left - right
  if (typeof left === 'boolean' && typeof right === 'boolean') return Number(left) - Number(right)
  return String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' })
}

export function columnSortValue(column, row) {
  if (typeof column.sortValue === 'function') return column.sortValue(row)
  const value = row?.[column.key]
  if (value == null || typeof value === 'object') return null
  return value
}

export function sortRows(rows, columns, sortKey, sortDirection) {
  if (!sortKey || !sortDirection) return rows
  const column = columns.find((item) => item.key === sortKey)
  if (!column) return rows
  const direction = sortDirection === 'desc' ? -1 : 1
  return [...rows].sort((left, right) => direction * compareSortValues(columnSortValue(column, left), columnSortValue(column, right)))
}

export function isSortableColumn(column) {
  if (column.sortable === false) return false
  if (column.key === 'actions') return false
  return true
}
