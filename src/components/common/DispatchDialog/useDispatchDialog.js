import { useContext } from 'react'
import { DispatchContext } from './dispatch-context'

export function useDispatchDialog() {
  const dispatch = useContext(DispatchContext)
  if (!dispatch) {
    throw new Error('useDispatchDialog must be used within DispatchProvider')
  }
  return dispatch
}
