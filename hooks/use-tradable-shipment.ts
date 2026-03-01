"use client"

import { useState, useEffect } from "react"
import type { TradableShipment } from "@/lib/types/loginet"

interface FetchedState {
  data: TradableShipment | null
  fetchedForId: number | null
  error: string | null
}

export function useTradableShipment(shipmentId: number | null) {
  const [state, setState] = useState<FetchedState>({
    data: null,
    fetchedForId: null,
    error: null,
  })

  useEffect(() => {
    if (!shipmentId) return

    const controller = new AbortController()

    fetch(`/api/shipments/tradable?ids=${shipmentId}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Не удалось загрузить детали перевозки")
        return res.json()
      })
      .then((json) => {
        const items = json.result?.items
        const shipment = Array.isArray(items) ? items[0] ?? null : json.result ?? null
        setState({ data: shipment, fetchedForId: shipmentId, error: null })
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setState({
          data: null,
          fetchedForId: shipmentId,
          error: err instanceof Error ? err.message : "Ошибка загрузки",
        })
      })

    return () => controller.abort()
  }, [shipmentId])

  if (!shipmentId) {
    return { data: null, loading: false, error: null }
  }

  const loading = state.fetchedForId !== shipmentId
  return {
    data: loading ? null : state.data,
    loading,
    error: loading ? null : state.error,
  }
}
