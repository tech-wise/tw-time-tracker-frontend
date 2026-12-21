import { styled } from '@mui/material/styles'
import { useMemo, useState } from 'react'
import Icon from '../../common/Icon'
import { tokens } from '../../../theme'
import { isSortableColumn, nextSortDirection, sortRows } from './sort'

const Wrap = styled('div')({
  overflow: 'auto',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 10,
})

const Table = styled('table', {
  shouldForwardProp: (prop) => prop !== 'dense' && prop !== 'minWidth',
})(({ dense, minWidth }) => ({
  width: '100%',
  borderCollapse: 'collapse',
  minWidth: minWidth || (dense ? 560 : 640),
  '& th': {
    padding: '12px 16px',
    color: tokens.textMuted,
    fontSize: 12,
    fontWeight: 500,
    textAlign: 'left',
    whiteSpace: 'nowrap',
    borderBottom: `1px solid ${tokens.line}`,
  },
  '& td': {
    padding: '13px 16px',
    fontSize: 13,
    color: tokens.text,
    borderBottom: `1px solid ${tokens.line}`,
    verticalAlign: 'middle',
  },
  '& tbody tr:last-child td': { borderBottom: 0 },
}))

const SortButton = styled('button', {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  margin: 0,
  padding: 0,
  border: 0,
  background: 'transparent',
  color: active ? tokens.brandForeground : 'inherit',
  font: 'inherit',
  fontWeight: active ? 650 : 500,
  cursor: 'pointer',
  '&:hover': { color: tokens.brandForeground },
  '&:focus-visible': { outline: `2px solid ${tokens.brand}`, outlineOffset: 2, borderRadius: 4 },
}))

const SortIcon = styled('span', {
  shouldForwardProp: (prop) => prop !== 'direction' && prop !== 'active',
})(({ direction, active }) => ({
  display: 'inline-flex',
  color: active ? tokens.brandForeground : tokens.textMuted,
  opacity: active ? 1 : 0.55,
  transform: direction === 'asc' ? 'rotate(180deg)' : 'none',
}))

const Row = styled('tr', {
  shouldForwardProp: (prop) => prop !== 'clickable' && prop !== 'selected',
})(({ clickable, selected }) => ({
  ...(clickable ? { cursor: 'pointer' } : {}),
  ...(clickable || selected
    ? {
        '&:hover, &[data-selected="true"]': { background: tokens.hover },
      }
    : {}),
  ...(selected ? { background: tokens.hover } : {}),
  '&:focus-visible': { outline: `2px solid ${tokens.brand}`, outlineOffset: -2 },
}))

const Empty = styled('td')({
  padding: '28px 16px',
  color: tokens.textSecondary,
  textAlign: 'center',
})

export default function DataTable({
  columns,
  rows,
  getRowKey,
  onRowClick,
  selectedKey,
  emptyLabel = 'Nothing to show.',
  dense = false,
  minWidth,
  sortKey,
  sortDirection,
  onSortChange,
}) {
  const controlled = typeof onSortChange === 'function'
  const [internalKey, setInternalKey] = useState('')
  const [internalDirection, setInternalDirection] = useState('asc')
  const activeKey = controlled ? sortKey : internalKey
  const activeDirection = controlled ? sortDirection : internalDirection
  const visibleRows = useMemo(
    () => (controlled ? rows : sortRows(rows, columns, activeKey, activeDirection)),
    [controlled, rows, columns, activeKey, activeDirection],
  )

  function handleSort(columnKey) {
    const nextDirection = nextSortDirection(activeKey, activeDirection, columnKey)
    if (controlled) {
      onSortChange(columnKey, nextDirection)
      return
    }
    setInternalKey(columnKey)
    setInternalDirection(nextDirection)
  }

  return (
    <Wrap>
      <Table dense={dense} minWidth={minWidth}>
        <thead>
          <tr>
            {columns.map((column) => {
              const sortable = isSortableColumn(column)
              const active = sortable && activeKey === column.key
              const ariaSort = !sortable ? undefined : active ? (activeDirection === 'desc' ? 'descending' : 'ascending') : 'none'
              return (
                <th
                  key={column.key}
                  style={column.width ? { width: column.width } : undefined}
                  aria-sort={ariaSort}
                >
                  {sortable ? (
                    <SortButton
                      type="button"
                      active={active}
                      onClick={() => handleSort(column.key)}
                      aria-label={`Sort by ${typeof column.header === 'string' ? column.header : column.key}`}
                    >
                      {column.header}
                      <SortIcon active={active} direction={active ? activeDirection : 'desc'}>
                        <Icon name="chevron-down" size={14} />
                      </SortIcon>
                    </SortButton>
                  ) : (
                    column.header
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {visibleRows.length === 0 ? (
            <tr>
              <Empty colSpan={columns.length}>{emptyLabel}</Empty>
            </tr>
          ) : (
            visibleRows.map((row) => {
              const key = getRowKey(row)
              const clickable = Boolean(onRowClick)
              return (
                <Row
                  key={key}
                  clickable={clickable}
                  selected={selectedKey === key}
                  data-selected={selectedKey === key ? 'true' : undefined}
                  role={clickable ? 'button' : undefined}
                  tabIndex={clickable ? 0 : undefined}
                  onClick={clickable ? () => onRowClick(row) : undefined}
                  onKeyDown={
                    clickable
                      ? (event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            onRowClick(row)
                          }
                        }
                      : undefined
                  }
                >
                  {columns.map((column) => (
                    <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
                  ))}
                </Row>
              )
            })
          )}
        </tbody>
      </Table>
    </Wrap>
  )
}
