"use client"

import { useState, useEffect, useCallback } from "react"
import type {
  MemberShipmentLot,
  MemberLotsFilters,
} from "@/lib/types/loginet"

interface LotsState {
  items: MemberShipmentLot[]
  total: number
  loading: boolean
  error: string | null
}

export function useLots(filters: MemberLotsFilters, archived = false) {
  const [state, setState] = useState<LotsState>({
    items: [],
    total: 0,
    loading: true,
    error: null,
  })

  const endpoint = archived ? "/api/lots/archived" : "/api/lots"
  const filtersKey = JSON.stringify(filters)

  const fetchLots = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))

    const currentFilters: MemberLotsFilters = JSON.parse(filtersKey)

    try {
      const params = new URLSearchParams()

      for (const [key, value] of Object.entries(currentFilters)) {
        if (value === undefined || value === null || value === "") continue
        if (Array.isArray(value)) {
          for (const v of value) {
            params.append(key, String(v))
          }
        } else if (typeof value === "boolean") {
          if (value) params.set(key, "true")
        } else {
          params.set(key, String(value))
        }
      }

      const res = await fetch(`${endpoint}?${params.toString()}`)
      if (!res.ok) {
        throw new Error("Не удалось загрузить заявки")
      }

      const data = await res.json()
      setState({
        items: data.result?.items || [],
        total: data.result?.total || 0,
        loading: false,
        error: null,
      })
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : "Ошибка загрузки",
      }))
    }
  }, [filtersKey, endpoint])

  useEffect(() => {
    fetchLots()
  }, [fetchLots])

  return { ...state, refetch: fetchLots }
}
