import logo from '../../../assets/images/tw_logo.svg'
import Icon from '../../../components/common/Icon'
import styles from './AuthLayout.module.css'

const highlights = [
  {
    icon: 'users',
    title: 'Who is in',
    text: 'Present, absent, and day-off counts for every Technology Wisdom team.',
  },
  {
    icon: 'calendar',
    title: 'The working week',
    text: 'Hours, overtime, and negative time stay on one weekly record.',
  },
  {
    icon: 'bell',
    title: 'Daily activity',
    text: 'Check-ins, check-outs, and project updates from desktop devices.',
  },
]

export default function AuthLayout({ children }) {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <img className={styles.logo} src={logo} alt="Technology Wisdom" />
        <div className={styles.copy}>
          <h1>Attendance for the whole company, in one view.</h1>
          <p>
            The Technology Wisdom time tracker. See who is in, review the week, and keep hours clear.
          </p>
        </div>
        <ul className={styles.highlights}>
          {highlights.map((item) => (
            <li key={item.title}>
              <span className={styles.icon} aria-hidden="true">
                <Icon name={item.icon} size={18} />
              </span>
              <span>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.aside}>
        <div className={styles.panel}>{children}</div>
      </section>
    </main>
  )
}
