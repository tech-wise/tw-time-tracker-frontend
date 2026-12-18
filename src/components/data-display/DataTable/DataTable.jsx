import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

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
}) {
  return (
    <Wrap>
      <Table dense={dense} minWidth={minWidth}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} style={column.width ? { width: column.width } : undefined}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <Empty colSpan={columns.length}>{emptyLabel}</Empty>
            </tr>
          ) : (
            rows.map((row) => {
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
