import styles from './DataTable.module.css'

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
    <div className={styles.wrap}>
      <table
        className={`${styles.table} ${dense ? styles.dense : ''}`}
        style={minWidth ? { minWidth } : undefined}
      >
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
              <td className={styles.empty} colSpan={columns.length}>
                {emptyLabel}
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const key = getRowKey(row)
              const clickable = Boolean(onRowClick)

              return (
                <tr
                  key={key}
                  className={`${clickable ? styles.clickable : ''} ${selectedKey === key ? styles.selected : ''}`}
                  role={clickable ? 'button' : undefined}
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
                  tabIndex={clickable ? 0 : undefined}
                >
                  {columns.map((column) => (
                    <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
                  ))}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
