import { useEffect, useState } from 'react'

export default function useConfiguration(
  id: string,
  onChange: (newValue: string) => void = () => {},
  defaultValue?: string
) {
  const [configState, setConfig] = useState<string | undefined>(defaultValue)

  useEffect(() => {
    const config = localStorage.getItem(id)
    if (config !== null && config !== configState) {
      setConfig(config)
    }
  }, [])

  const setConfiguration = (value: string) => {
    localStorage.setItem(id, value)

    if (value === configState) return

    setConfig(value)
    if (onChange) onChange(value)
  }

  return [configState, setConfiguration]
}
