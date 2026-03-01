"use client"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RefreshCw,
} from "lucide-react"

interface OrdersPaginationProps {
  total: number
  offset: number
  limit: number
  loading?: boolean
  onChange: (offset: number) => void
  onLimitChange: (limit: number) => void
  onRefresh: () => void
}

const PAGE_SIZES = [10, 25, 50, 100]

export function OrdersPagination({
  total,
  offset,
  limit,
  loading,
  onChange,
  onLimitChange,
  onRefresh,
}: OrdersPaginationProps) {
  const currentPage = Math.floor(offset / limit) + 1
  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <div className="flex items-center justify-between border-t pt-3">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-xs"
            disabled={currentPage <= 1}
            onClick={() => onChange(0)}
            title="Первая страница"
          >
            <ChevronsLeft className="size-3.5" />
          </Button>
          <Button
            variant="outline"
            size="icon-xs"
            disabled={currentPage <= 1}
            onClick={() => onChange(Math.max(0, offset - limit))}
            title="Предыдущая"
          >
            <ChevronLeft className="size-3.5" />
          </Button>
          <span className="px-2 text-sm tabular-nums">
            {currentPage}
          </span>
          <Button
            variant="outline"
            size="icon-xs"
            disabled={currentPage >= totalPages}
            onClick={() => onChange(offset + limit)}
            title="Следующая"
          >
            <ChevronRight className="size-3.5" />
          </Button>
          <Button
            variant="outline"
            size="icon-xs"
            disabled={currentPage >= totalPages}
            onClick={() => onChange((totalPages - 1) * limit)}
            title="Последняя страница"
          >
            <ChevronsRight className="size-3.5" />
          </Button>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Показать на стр.:</span>
          <Select
            value={String(limit)}
            onValueChange={(val) => onLimitChange(Number(val))}
          >
            <SelectTrigger className="h-7 w-[70px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <span className="text-sm text-muted-foreground">
          Всего: {total}
        </span>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={loading}
        className="gap-1.5"
      >
        Обновить
        <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
      </Button>
    </div>
  )
}
