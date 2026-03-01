"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpDown, Star, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formatDate,
  formatPriceShort,
  formatCountdown,
  getVehicleTypeName,
  getRouteDirection,
} from "@/lib/format"
;
import type { MemberShipmentLot } from "@/lib/types/loginet";

interface OrdersTableProps {
  items: MemberShipmentLot[];
  loading: boolean;
  onSelect: (lot: MemberShipmentLot) => void;
  onSort: (field: number) => void;
}

export function OrdersTable({
  items,
  loading,
  onSelect,
  onSort,
}: OrdersTableProps) {
  if (loading) {
    return <TableSkeleton />;
  }

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed p-12 text-muted-foreground">
        Заявки не найдены. Попробуйте изменить фильтры.
      </div>
    );
  }

  return (
    <div className="rounded-lg border overflow-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead className="w-10" />
            <TableHead className="whitespace-nowrap">
              <Button
                variant="ghost"
                size="sm"
                className="-ml-3 h-8 gap-1"
                onClick={() => onSort(2)}
              >
                No
                <ArrowUpDown className="size-3" />
              </Button>
            </TableHead>
            <TableHead className="whitespace-nowrap">
              <Button
                variant="ghost"
                size="sm"
                className="-ml-3 h-8 gap-1"
                onClick={() => onSort(3)}
              >
                Загрузка
                <ArrowUpDown className="size-3" />
              </Button>
            </TableHead>
            <TableHead className="whitespace-nowrap">
              <Button
                variant="ghost"
                size="sm"
                className="-ml-3 h-8 gap-1"
                onClick={() => onSort(4)}
              >
                Статус
                <ArrowUpDown className="size-3" />
              </Button>
            </TableHead>
            <TableHead className="min-w-[280px]">
              Направление перевозки
            </TableHead>
            <TableHead>Организатор</TableHead>
            <TableHead>Тип ТС</TableHead>
            <TableHead className="text-right">Действие</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((lot) => {
            const route = lot.shipmentInfo.routes[0]
            const { fromLabel, toLabel } = getRouteDirection(lot)
            const countdown = formatCountdown(lot.activity.end)
            const isEnding =
              countdown !== "Завершен" && !countdown.includes("ч")

            return (
              <TableRow
                key={lot.id}
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => onSelect(lot)}
              >
                <TableCell className="w-10 px-3">
                  <Star className="size-4 text-muted-foreground/40" />
                </TableCell>
                <TableCell className="font-medium text-primary whitespace-nowrap">
                  {lot.shipmentInfo.name}
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatDate(
                    lot.shipmentInfo.localBeginDate?.begin ||
                      lot.shipmentInfo.beginDate.begin
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <span
                    className={`text-sm ${isEnding ? "text-red-600 font-medium" : "text-muted-foreground"}`}
                  >
                    {countdown}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="text-sm whitespace-nowrap">
                    <span>{fromLabel}</span>
                    <span className="mx-1.5 text-muted-foreground">--&gt;</span>
                    <span>{toLabel}</span>
                  </div>
                </TableCell>
                <TableCell
                  className="text-sm max-w-[160px] truncate"
                  title={lot.organizer.name}
                >
                  {lot.organizer.name}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Truck className="size-4 shrink-0" />
                    <span className="truncate max-w-[100px]">
                      {route
                        ? getVehicleTypeName(route.requirement.vehicleType)
                        : "—"}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      Шаг: {formatPriceShort(lot.step)} р.
                    </span>
                    <span className="text-xs font-medium text-primary">
                      Старт: {formatPriceShort(lot.startPrice)} р.
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

const SKELETON_COLS = 8;

function TableSkeleton() {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            {Array.from({ length: SKELETON_COLS }).map((_, i) => (
              <TableHead key={i}>
                <Skeleton className="h-4 w-16" />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 10 }).map((_, i) => (
            <TableRow key={i}>
              {Array.from({ length: SKELETON_COLS }).map((_, j) => (
                <TableCell key={j}>
                  <Skeleton className="h-4 w-full" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
