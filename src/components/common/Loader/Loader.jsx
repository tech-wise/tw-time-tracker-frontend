import { keyframes, styled } from '@mui/material/styles'
import { tokens } from '../../../theme'

const fade = keyframes`
  0% { opacity: 1; }
  100% { opacity: 0.15; }
`

const Wrap = styled('div', {
  shouldForwardProp: (prop) => prop !== 'compact',
})(({ compact }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  padding: compact ? '12px 0' : '28px 16px',
}))

const Spinner = styled('span', {
  shouldForwardProp: (prop) => prop !== 'size',
})(({ size }) => ({
  position: 'relative',
  display: 'inline-block',
  width: size,
  height: size,
  color: tokens.text,
}))

const Spoke = styled('span', {
  shouldForwardProp: (prop) => prop !== 'index' && prop !== 'size',
})(({ index, size }) => {
  const barWidth = Math.max(2.5, size * 0.08)
  const barHeight = size * 0.26
  return {
    position: 'absolute',
    left: '50%',
    top: 0,
    width: barWidth,
    height: barHeight,
    marginLeft: -barWidth / 2,
    borderRadius: 999,
    background: 'currentColor',
    transformOrigin: `50% ${size / 2}px`,
    transform: `rotate(${index * 30}deg)`,
    animation: `${fade} 1s linear infinite`,
    animationDelay: `${-(1 - index / 12)}s`,
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
      opacity: 0.35 + (index / 12) * 0.65,
    },
  }
})

const SIZES = {
  sm: 22,
  md: 40,
  lg: 56,
}

export default function Loader({ label = 'Loading', size = 'md', compact = false }) {
  const pixelSize = SIZES[size] ?? SIZES.md
  return (
    <Wrap compact={compact} role="status" aria-live="polite" aria-label={label}>
      <Spinner size={pixelSize} aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <Spoke key={index} index={index} size={pixelSize} />
        ))}
      </Spinner>
    </Wrap>
  )
}
