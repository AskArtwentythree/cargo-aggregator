"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { VEHICLE_TYPES } from "@/lib/constants"
import type { MemberLotsFilters } from "@/lib/types/loginet"

interface OrdersFiltersProps {
  filters: MemberLotsFilters
  onChange: (filters: MemberLotsFilters) => void
  expanded: boolean
  onToggleExpanded: () => void
}

const POPULAR_VEHICLE_TYPES = [1, 2, 8, 9, 11, 13, 14, 15, 55]

export function OrdersFilters({
  filters,
  onChange,
}: OrdersFiltersProps) {
  function update(partial: Partial<MemberLotsFilters>) {
    onChange({ ...filters, ...partial, offset: 0 })
  }

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Точка загрузки</Label>
          <Input
            placeholder="Город / регион"
            value={filters.from || ""}
            onChange={(e) => update({ from: e.target.value || undefined })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Точка разгрузки</Label>
          <Input
            placeholder="Город / регион"
            value={filters.to || ""}
            onChange={(e) => update({ to: e.target.value || undefined })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Дата загрузки от</Label>
          <Input
            type="date"
            value={filters.beginDateFrom?.split("T")[0] || ""}
            onChange={(e) =>
              update({
                beginDateFrom: e.target.value
                  ? `${e.target.value}T00:00:00Z`
                  : undefined,
              })
            }
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Дата загрузки до</Label>
          <Input
            type="date"
            value={filters.beginDateTo?.split("T")[0] || ""}
            onChange={(e) =>
              update({
                beginDateTo: e.target.value
                  ? `${e.target.value}T23:59:59Z`
                  : undefined,
              })
            }
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Тип ТС</Label>
          <Select
            value={filters.vehicleTypes?.[0]?.toString() ?? "all"}
            onValueChange={(val) =>
              update({
                vehicleTypes: val === "all" ? undefined : [Number(val)],
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Все типы" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Все типы</SelectItem>
              {POPULAR_VEHICLE_TYPES.map((type) => (
                <SelectItem key={type} value={type.toString()}>
                  {VEHICLE_TYPES[type]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Тоннаж от (кг)</Label>
          <Input
            type="number"
            placeholder="0"
            value={filters.tonnageFrom || ""}
            onChange={(e) =>
              update({
                tonnageFrom: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Тоннаж до (кг)</Label>
          <Input
            type="number"
            placeholder="0"
            value={filters.tonnageTo || ""}
            onChange={(e) =>
              update({
                tonnageTo: e.target.value ? Number(e.target.value) : undefined,
              })
            }
          />
        </div>

        <div className="flex flex-col justify-end gap-3">
          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={filters.withParticipationOnly || false}
              onCheckedChange={(checked) =>
                update({ withParticipationOnly: checked === true || undefined })
              }
            />
            Только с моим участием
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={filters.onlyTops || false}
              onCheckedChange={(checked) =>
                update({ onlyTops: checked === true || undefined })
              }
            />
            Только избранное
          </label>
        </div>
      </div>
    </div>
  )
}
