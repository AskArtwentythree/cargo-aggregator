"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Truck, Loader2 } from "lucide-react"
import {
  formatDateTime,
  formatPrice,
  formatPriceShort,
  formatTonnage,
  formatVolume,
  getVehicleTypeName,
  getBiddingStatus,
  getAuctionTypeName,
  formatCountdown,
  formatRebiddingInterval,
  formatDateShort,
  formatTime,
} from "@/lib/format"
import type { MemberShipmentLot, TradableRoute, TradableDelivery } from "@/lib/types/loginet"
import { useTradableShipment } from "@/hooks/use-tradable-shipment"

interface LotDetailModalProps {
  lot: MemberShipmentLot | null
  open: boolean
  onClose: () => void
}

export function LotDetailModal({ lot, open, onClose }: LotDetailModalProps) {
  const shipmentId = open && lot ? lot.shipmentInfo.id : null
  const { data: tradable, loading: tradableLoading } = useTradableShipment(shipmentId)

  if (!lot) return null

  const status = getBiddingStatus(lot.status)
  const ownBids = lot.ownBids || []
  const countdown = formatCountdown(lot.activity.end)

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0">
        <div className="sticky top-0 z-10 border-b bg-background px-6 pt-6 pb-4">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <DialogTitle className="text-lg">
                Перевозка {lot.shipmentInfo.name}
              </DialogTitle>
              <Badge
                variant="secondary"
                className={`text-xs ${status.color}`}
              >
                {status.label}
              </Badge>
            </div>
            <DialogDescription className="sr-only">
              Детали перевозки {lot.shipmentInfo.name}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
            <StatItem label="Статус" value={countdown} highlight={countdown !== "Завершен" && !countdown.includes("ч")} />
            <StatItem label="Лучшая ст-ка" value={lot.bestBid ? formatPriceShort(lot.bestBid.value) + " \u20BD" : "Нет ставок"} />
            <StatItem label="Шаг" value={lot.isPercentStepType ? `${lot.step}%` : formatPriceShort(lot.step) + " \u20BD"} />
            <StatItem label="Переторжка" value={formatRebiddingInterval(lot.rebiddingIntervalSec)} />
          </div>
        </div>

        <div className="flex flex-col gap-5 px-6 py-5">
          {/* --- Общая информация --- */}
          <section className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <LabelValue label="Тип торга" value={getAuctionTypeName(lot.type)} />
            <LabelValue label="Стартовая цена" value={`${formatPrice(lot.startPrice)}${lot.withVAT ? " (с НДС)" : " (без НДС)"}`} />
            <LabelValue label="Организатор" value={lot.organizer.name} />
            <LabelValue label="Всего ставок" value={String(lot.bidCount)} />
            <LabelValue label="Торг открыт" value={formatDateTime(lot.userLocalActivity.begin)} />
            <LabelValue label="Торг закрыт" value={formatDateTime(lot.userLocalActivity.end)} />
          </section>

          <Separator />

          {/* --- Рейсы --- */}
          <section>
            <h3 className="mb-3 text-sm font-semibold">Рейсы</h3>

            {tradableLoading && (
              <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Загрузка детальной информации...
              </div>
            )}

            <div className="flex flex-col gap-6">
              {tradable?.routes ? (
                tradable.routes.map((route) => (
                  <TradableRouteCard key={route.id} route={route} />
                ))
              ) : (
                lot.shipmentInfo.routes.map((route) => (
                  <FallbackRouteCard key={route.id} route={route} />
                ))
              )}
            </div>
          </section>

          <Separator />

          {/* --- Ставки --- */}
          <section>
            <h3 className="mb-3 text-sm font-semibold">Ставки</h3>

            {lot.bestBid && (
              <div className="mb-3 rounded-md border bg-muted/30 p-3">
                <div className="text-xs text-muted-foreground">Лучшая ставка</div>
                <div className="flex items-baseline gap-3">
                  <span className="text-xl font-semibold">
                    {formatPrice(lot.bestBid.value)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {formatDateTime(lot.bestBid.userLocalTimestamp)}
                  </span>
                </div>
              </div>
            )}

            {ownBids.length > 0 ? (
              <div>
                <h4 className="mb-2 text-sm text-muted-foreground">
                  Ваши ставки ({ownBids.length})
                </h4>
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Сумма</TableHead>
                        <TableHead>Дата подачи ТС</TableHead>
                        <TableHead>Время ставки</TableHead>
                        <TableHead>Комментарий</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ownBids.map((bid) => (
                        <TableRow key={bid.id}>
                          <TableCell className="font-medium">
                            {formatPrice(bid.value)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {bid.localArrival
                              ? formatDateTime(bid.localArrival.begin)
                              : "\u2014"}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDateTime(bid.userLocalTimestamp)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {bid.comment || "\u2014"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                Вы ещё не делали ставок по этому лоту
              </div>
            )}

            <p className="mt-2 text-xs text-muted-foreground">
              Общее количество ставок: {lot.bidCount}.
              Полная история ставок доступна только организатору торга.
            </p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function TradableRouteCard({ route }: { route: TradableRoute }) {
  return (
    <div className="rounded-lg border">
      <div className="border-b bg-muted/30 px-4 py-2.5">
        <span className="text-sm font-medium">Рейс {route.name}</span>
      </div>

      {/* Точки маршрута */}
      <div className="px-4 py-3">
        <div className="flex flex-col gap-0">
          {route.points.map((point, idx) => {
            const letter = String.fromCharCode(65 + idx)
            const isFirst = idx === 0
            const isLast = idx === route.points.length - 1
            const addr = point.address
            const fullAddr = [addr.country, addr.region, addr.district, addr.settlement, addr.street, addr.building]
              .filter(Boolean)
              .join(", ")

            return (
              <div key={point.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      isFirst
                        ? "bg-green-100 text-green-700"
                        : isLast
                          ? "bg-red-100 text-red-700"
                          : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {letter}
                  </div>
                  {!isLast && (
                    <div className="my-0.5 h-full w-px bg-border" />
                  )}
                </div>
                <div className="flex flex-col gap-0.5 pb-3">
                  <div className="flex items-baseline gap-2 text-sm">
                    <span className="font-medium">
                      {formatDateShort(point.localPeriodBegin)}
                    </span>
                    <span className="text-muted-foreground">
                      {formatTime(point.localPeriodBegin)}
                      {point.localPeriodBegin !== point.localPeriodEnd &&
                        ` \u2014 ${formatTime(point.localPeriodEnd)}`}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-snug">
                    {fullAddr || addr.additionalInfo || "\u2014"}
                  </p>
                  {addr.region && (
                    <p className="text-xs text-muted-foreground/70">
                      {addr.region}, Российская Федерация
                    </p>
                  )}
                  {point.store && point.store.name && (
                    <p className="text-xs text-muted-foreground/70">
                      Склад: {point.store.name} ({point.store.code})
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Транспорт */}
      <div className="border-t bg-muted/20 px-4 py-3">
        <h4 className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Транспорт к рейсу {route.name}
        </h4>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <Truck className="size-4 text-muted-foreground" />
            <span>{getVehicleTypeName(route.vehicleType)}</span>
          </div>
          <Separator orientation="vertical" className="h-4" />
          <span>
            Тоннаж: <span className="font-medium">{formatTonnage(route.tonnageKg)}</span>
          </span>
          {route.volumeCm > 0 && (
            <>
              <Separator orientation="vertical" className="h-4" />
              <span>
                Объём: <span className="font-medium">{formatVolume(route.volumeCm)}</span>
              </span>
            </>
          )}
          {(route.temperatureMin != null || route.temperatureMax != null) &&
            (route.temperatureMin !== 0 || route.temperatureMax !== 0) && (
            <>
              <Separator orientation="vertical" className="h-4" />
              <span>
                Температура: <span className="font-medium">{route.temperatureMin}\u00B0..{route.temperatureMax}\u00B0C</span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Грузы (детальные) */}
      {route.deliveries.length > 0 && (
        <div className="border-t px-4 py-3">
          <h4 className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Грузы к рейсу {route.name}
          </h4>
          <div className="flex flex-col gap-3">
            {route.deliveries.map((delivery, dIdx) => (
              <TradableDeliveryCard key={`${delivery.id}-${dIdx}`} delivery={delivery} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function TradableDeliveryCard({ delivery }: { delivery: TradableDelivery }) {
  return (
    <div className="rounded-md border p-3">
      <div className="mb-1 text-xs text-muted-foreground">
        {delivery.cargoType.name}
      </div>
      <p className="text-sm font-medium">{delivery.name}</p>

      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        {delivery.cargoCode && (
          <LabelValue label="Код" value={delivery.cargoCode} />
        )}
        {delivery.netWeight != null && delivery.netWeight > 0 && (
          <LabelValue label="Вес нетто" value={`${delivery.netWeight} кг`} />
        )}
        {delivery.weight != null && delivery.weight > 0 && (
          <LabelValue label="Вес с тарой" value={`${delivery.weight} кг`} />
        )}
        {delivery.insurance != null && (
          <LabelValue
            label="Страхование"
            value={delivery.insurance ? "Требуется" : "Не требуется"}
          />
        )}
        {delivery.packageCount != null && delivery.packageCount > 0 && (
          <LabelValue label="Кол-во мест" value={String(delivery.packageCount)} />
        )}
        {(delivery.length != null && delivery.length > 0) && (
          <LabelValue
            label="Габариты (ДхШхВ)"
            value={`${delivery.length}x${delivery.width}x${delivery.height} см`}
          />
        )}
        {delivery.volumeCm != null && delivery.volumeCm > 0 && (
          <LabelValue label="Объём" value={formatVolume(delivery.volumeCm)} />
        )}
        {(delivery.temperatureMin != null || delivery.temperatureMax != null) &&
          (delivery.temperatureMin !== 0 || delivery.temperatureMax !== 0) && (
          <LabelValue
            label="Температура"
            value={`${delivery.temperatureMin}\u00B0..${delivery.temperatureMax}\u00B0C`}
          />
        )}
      </div>

      <Separator className="my-2" />

      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        <div>
          <span className="text-muted-foreground">Грузоотправитель: </span>
          <span className="font-medium">{delivery.sender || "\u2014"}</span>
          {delivery.senderContactName && (
            <p className="text-xs text-muted-foreground">
              {delivery.senderContactName}
              {delivery.senderContactPhone && `, ${delivery.senderContactPhone}`}
            </p>
          )}
        </div>
        <div>
          <span className="text-muted-foreground">Грузополучатель: </span>
          <span className="font-medium">{delivery.receiver || "\u2014"}</span>
          {delivery.receiverContactName && (
            <p className="text-xs text-muted-foreground">
              {delivery.receiverContactName}
              {delivery.receiverContactPhone && `, ${delivery.receiverContactPhone}`}
            </p>
          )}
        </div>
      </div>

      {delivery.comment && (
        <p className="mt-2 text-xs text-muted-foreground">
          Комментарий: {delivery.comment}
        </p>
      )}
    </div>
  )
}

function FallbackRouteCard({ route }: { route: import("@/lib/types/loginet").Route }) {
  return (
    <div className="rounded-lg border">
      <div className="border-b bg-muted/30 px-4 py-2.5">
        <span className="text-sm font-medium">Рейс {route.name}</span>
      </div>

      <div className="px-4 py-3">
        <div className="flex flex-col gap-0">
          {route.points.map((point, idx) => {
            const letter = String.fromCharCode(65 + idx)
            const isFirst = idx === 0
            const isLast = idx === route.points.length - 1

            return (
              <div key={point.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      isFirst
                        ? "bg-green-100 text-green-700"
                        : isLast
                          ? "bg-red-100 text-red-700"
                          : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {letter}
                  </div>
                  {!isLast && (
                    <div className="my-0.5 h-full w-px bg-border" />
                  )}
                </div>
                <div className="flex flex-col gap-0.5 pb-3">
                  <div className="flex items-baseline gap-2 text-sm">
                    <span className="font-medium">
                      {formatDateShort(point.localPeriod.begin)}
                    </span>
                    <span className="text-muted-foreground">
                      {formatTime(point.localPeriod.begin)}
                      {point.localPeriod.begin !== point.localPeriod.end &&
                        ` \u2014 ${formatTime(point.localPeriod.end)}`}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-snug">
                    {point.address.fullAddress}
                  </p>
                  <p className="text-xs text-muted-foreground/70">
                    {point.address.region?.value}, Российская Федерация
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="border-t bg-muted/20 px-4 py-3">
        <h4 className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Транспорт к рейсу {route.name}
        </h4>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <Truck className="size-4 text-muted-foreground" />
            <span>{getVehicleTypeName(route.requirement.vehicleType)}</span>
          </div>
          <Separator orientation="vertical" className="h-4" />
          <span>
            Тоннаж: <span className="font-medium">{formatTonnage(route.requirement.tonnageKg)}</span>
          </span>
          {route.requirement.volumeCm > 0 && (
            <>
              <Separator orientation="vertical" className="h-4" />
              <span>
                Объём: <span className="font-medium">{formatVolume(route.requirement.volumeCm)}</span>
              </span>
            </>
          )}
        </div>
      </div>

      {route.deliveries.length > 0 && (
        <div className="border-t px-4 py-3">
          <h4 className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Грузы к рейсу {route.name}
          </h4>
          <div className="flex flex-col gap-3">
            {route.deliveries.map((delivery, dIdx) => (
              <div
                key={`${delivery.id}-${dIdx}`}
                className="rounded-md border p-3"
              >
                <div className="mb-1 text-xs text-muted-foreground">
                  {delivery.cargoType.name}
                </div>
                <p className="text-sm font-medium">{delivery.name}</p>
                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <LabelValue label="Грузоотправитель" value={delivery.sender.name} />
                  <LabelValue label="Грузополучатель" value={delivery.receiver.name} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatItem({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={`text-sm font-semibold ${highlight ? "text-red-600" : ""}`}>
        {value}
      </div>
    </div>
  )
}

function LabelValue({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-muted-foreground">{label}: </span>
      <span className="font-medium">{value}</span>
    </div>
  )
}
