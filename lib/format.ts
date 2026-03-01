import { format, parseISO } from "date-fns"
import { ru } from "date-fns/locale"
import { VEHICLE_TYPES, BIDDING_STATUSES, AUCTION_TYPES } from "@/lib/constants"
import type { MemberShipmentLot, RoutePoint } from "@/lib/types/loginet"

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "dd MMM yyyy", { locale: ru })
  } catch {
    return dateStr
  }
}

export function formatDateTime(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "dd.MM.yyyy HH:mm", { locale: ru })
  } catch {
    return dateStr
  }
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatPriceShort(value: number): string {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatTonnage(kg: number): string {
  if (kg >= 1000) {
    return `${(kg / 1000).toFixed(kg % 1000 === 0 ? 0 : 1)} т`
  }
  return `${kg} кг`
}

export function formatVolume(cm: number): string {
  if (cm === 0) return "—"
  return `${cm} м\u00B3`
}

export function formatCountdown(endDateStr: string): string {
  const end = new Date(endDateStr).getTime()
  const now = Date.now()
  const diff = end - now

  if (diff <= 0) return "Завершен"

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

  if (hours > 0) {
    return `${hours} ч ${minutes} мин`
  }
  return `${minutes} мин`
}

export function getVehicleTypeName(type: number): string {
  return VEHICLE_TYPES[type] || `Тип ${type}`
}

export function getBiddingStatus(status: number) {
  return BIDDING_STATUSES[status] || { label: `Статус ${status}`, color: "bg-gray-100 text-gray-700" }
}

export function getRouteDirection(lot: MemberShipmentLot): {
  from: string
  to: string
  fromLabel: string
  toLabel: string
} {
  const route = lot.shipmentInfo.routes[0]
  if (!route || route.points.length === 0) {
    return { from: "—", to: "—", fromLabel: "—", toLabel: "—" }
  }

  const firstPoint = route.points[0]
  const lastPoint = route.points[route.points.length - 1]
  const fromCity = getSettlement(firstPoint)
  const toCity = getSettlement(lastPoint)

  const delivery = route.deliveries[0]
  const senderName = delivery?.sender?.name
  const receiverName = delivery?.receiver?.name

  return {
    from: fromCity,
    to: toCity,
    fromLabel: senderName ? `${senderName}(${fromCity})` : fromCity,
    toLabel: receiverName ? `${receiverName}(${toCity})` : toCity,
  }
}

export function getAuctionTypeName(type: number): string {
  return AUCTION_TYPES[type] || `Тип ${type}`
}

export function formatRebiddingInterval(seconds: number): string {
  if (seconds >= 60) {
    const min = Math.floor(seconds / 60)
    return `${min} мин`
  }
  return `${seconds} сек`
}

export function formatTime(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "HH:mm", { locale: ru })
  } catch {
    return dateStr
  }
}

export function formatDateShort(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "d MMM", { locale: ru })
  } catch {
    return dateStr
  }
}

function getSettlement(point: RoutePoint): string {
  return point.address.settlement?.value || point.address.region?.value || "—"
}
