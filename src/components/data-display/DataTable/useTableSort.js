import { useState } from 'react'
import { nextSortDirection } from './sort'

export default function useTableSort({ defaultKey = '', defaultDirection = 'asc' } = {}) {
  const [sortKey, setSortKey] = useState(defaultKey)
  const [sortDirection, setSortDirection] = useState(defaultDirection)

  function onSortChange(nextKey, nextDirection) {
    setSortKey(nextKey)
    setSortDirection(nextDirection ?? nextSortDirection(sortKey, sortDirection, nextKey))
  }

  return { sortKey, sortDirection, onSortChange }
}
