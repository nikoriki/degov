import { useEffect } from 'react'
import { useAtomValue } from 'jotai'
import { uiSoundVolumeAtom } from '../store/atoms'
import { playClickSound, setUiSoundVolume } from '../utils/sounds'

export const useUiSounds = () => {
  const uiSoundVolume = useAtomValue(uiSoundVolumeAtom)

  useEffect(() => {
    setUiSoundVolume(uiSoundVolume / 100)
  }, [uiSoundVolume])

  useEffect(() => {
    let lastClick = 0
    const clickableSelector =
      'button,[role="button"],[data-sound="click"],a[href],input[type="button"],input[type="submit"]'
    const handler = (event: PointerEvent) => {
      const path = event.composedPath ? event.composedPath() : []
      const target = event.target as HTMLElement | null
      const candidate = [target, ...path].find((item) => item instanceof HTMLElement) as
        | HTMLElement
        | undefined
      const clickable = candidate?.closest(clickableSelector)

      if (!clickable) {
        return
      }

      if (clickable.getAttribute('aria-disabled') === 'true') {
        return
      }

      if (
        (clickable instanceof HTMLButtonElement || clickable instanceof HTMLInputElement) &&
        clickable.disabled
      ) {
        return
      }

      const now = Date.now()
      if (now - lastClick < 80) return
      lastClick = now
      playClickSound()
    }

    document.addEventListener('pointerdown', handler, true)
    return () => {
      document.removeEventListener('pointerdown', handler, true)
    }
  }, [])
}
