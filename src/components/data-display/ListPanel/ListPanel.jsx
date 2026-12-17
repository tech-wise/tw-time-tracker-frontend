import { styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

const Panel = styled('section')({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  padding: '12px 14px 14px',
  background: tokens.surface,
  border: `1px solid ${tokens.border}`,
  borderRadius: 12,
  boxShadow: tokens.shadowSm,
})

const Head = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 10,
  minHeight: 34,
})

const Title = styled('h2')({
  margin: 0,
  fontSize: 15,
  fontWeight: 650,
  color: tokens.text,
})

const Description = styled('p')({
  margin: '2px 0 0',
  color: tokens.textSecondary,
  fontSize: 12,
})

const Actions = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  flexShrink: 0,
})

const TopBar = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 10,
})

export function ListTopBar({ children }) {
  return <TopBar>{children}</TopBar>
}

export default function ListPanel({ title, description, actions, children }) {
  return (
    <Panel>
      <Head>
        <div>
          <Title>{title}</Title>
          {description ? <Description>{description}</Description> : null}
        </div>
        {actions ? <Actions>{actions}</Actions> : null}
      </Head>
      {children}
    </Panel>
  )
}
