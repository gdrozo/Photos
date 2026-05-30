import { useEffect, useState } from "react"

export default function useSyncState<T>(initialState: T) {
    const [state, setState] = useState<T>(initialState)

    useEffect(() => {
        setState(initialState)
    }, [initialState])

    return [state, setState] as const
}