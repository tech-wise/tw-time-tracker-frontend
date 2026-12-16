import Icon from '../../../components/common/Icon'
import DataTable from '../../../components/data-display/DataTable'
import styles from './DepartmentTable.module.css'

function formatWhen(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export default function DepartmentTable({ departments, canManage, onEdit, onDelete }) {
  const columns = [
    {
      key: 'code',
      header: 'Code',
      width: '140px',
      render: (department) => <span className={styles.code}>{department.code}</span>,
    },
    {
      key: 'name',
      header: 'Name',
      render: (department) => <span className={styles.name}>{department.name}</span>,
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      width: '160px',
      render: (department) => formatWhen(department.updatedAt),
    },
  ]

  if (canManage) {
    columns.push({
      key: 'actions',
      header: 'Action',
      width: '110px',
      render: (department) => (
        <span className={styles.actions}>
          <button type="button" aria-label={`Edit ${department.name}`} onClick={() => onEdit(department)}>
            <Icon name="edit" size={20} />
          </button>
          <button
            type="button"
            className={styles.delete}
            aria-label={`Delete ${department.name}`}
            onClick={() => onDelete(department)}
          >
            <Icon name="trash" size={20} />
          </button>
        </span>
      ),
    })
  }

  return (
    <DataTable
      columns={columns}
      rows={departments}
      getRowKey={(department) => department.id}
      emptyLabel="No departments yet."
    />
  )
}
