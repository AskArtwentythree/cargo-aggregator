"use client"

import { useState } from "react"
import { Search, SlidersHorizontal, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { OrdersFilters } from "@/components/orders/orders-filters"
import { OrdersTable } from "@/components/orders/orders-table"
import { OrdersPagination } from "@/components/orders/orders-pagination"
import { LotDetailModal } from "@/components/orders/lot-detail-modal"
import { useLots } from "@/hooks/use-lots"
import type { MemberLotsFilters, MemberShipmentLot } from "@/lib/types/loginet"

const DEFAULT_FILTERS: MemberLotsFilters = {
  limit: 25,
  offset: 0,
  sortField: 0,
  sortDirection: 1,
}

type LotsTab = "active" | "approval" | "archived"

const TABS: { value: LotsTab; label: string; statuses?: number[] }[] = [
  { value: "active", label: "Активные", statuses: [1, 2] },
  { value: "approval", label: "На согласовании", statuses: [3] },
  { value: "archived", label: "Архивные" },
]

export default function OrdersPage() {
  const [tab, setTab] = useState<LotsTab>("active")
  const [filters, setFilters] = useState<MemberLotsFilters>(DEFAULT_FILTERS)
  const [filtersExpanded, setFiltersExpanded] = useState(false)
  const [searchValue, setSearchValue] = useState("")
  const [selectedLot, setSelectedLot] = useState<MemberShipmentLot | null>(null)

  const currentTab = TABS.find((t) => t.value === tab)!

  const effectiveFilters: MemberLotsFilters = {
    ...filters,
    name: searchValue || undefined,
    biddingStatuses:
      tab !== "archived" ? currentTab.statuses : filters.biddingStatuses,
  }

  const { items, total, loading, error, refetch } = useLots(
    effectiveFilters,
    tab === "archived"
  )

  function handleTabChange(newTab: LotsTab) {
    setTab(newTab)
    setFilters(DEFAULT_FILTERS)
    setSearchValue("")
  }

  function handleSort(field: number) {
    setFilters((prev) => ({
      ...prev,
      sortField: field,
      sortDirection:
        prev.sortField === field && prev.sortDirection === 0 ? 1 : 0,
    }))
  }

  const hasActiveFilters =
    filters.from ||
    filters.to ||
    filters.beginDateFrom ||
    filters.beginDateTo ||
    (filters.vehicleTypes && filters.vehicleTypes.length > 0) ||
    filters.tonnageFrom ||
    filters.tonnageTo ||
    filters.withParticipationOnly ||
    filters.onlyTops

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold tracking-tight">Доступные торги</h1>

      <div className="flex items-center justify-between gap-4">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Поиск"
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value)
              setFilters((prev) => ({ ...prev, offset: 0 }))
            }}
            className="pl-9 h-9"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg border bg-muted/30 p-0.5">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => handleTabChange(t.value)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                tab === t.value
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={filtersExpanded ? "secondary" : "outline"}
            size="sm"
            onClick={() => setFiltersExpanded(!filtersExpanded)}
            className="gap-1.5"
          >
            <SlidersHorizontal className="size-4" />
            Фильтр
            {hasActiveFilters && (
              <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[9px] text-primary-foreground">
                *
              </span>
            )}
          </Button>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFilters(DEFAULT_FILTERS)}
            >
              <X className="size-4" />
            </Button>
          )}
        </div>
      </div>

      {filtersExpanded && (
        <OrdersFilters
          filters={filters}
          onChange={setFilters}
          expanded={true}
          onToggleExpanded={() => setFiltersExpanded(false)}
        />
      )}

      {error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <OrdersTable
        items={items}
        loading={loading}
        onSelect={setSelectedLot}
        onSort={handleSort}
      />

      <OrdersPagination
        total={total}
        offset={filters.offset || 0}
        limit={filters.limit || 25}
        loading={loading}
        onChange={(offset) => setFilters((prev) => ({ ...prev, offset }))}
        onLimitChange={(limit) =>
          setFilters((prev) => ({ ...prev, limit, offset: 0 }))
        }
        onRefresh={refetch}
      />

      <LotDetailModal
        lot={selectedLot}
        open={selectedLot !== null}
        onClose={() => setSelectedLot(null)}
      />
    </div>
  )
}
