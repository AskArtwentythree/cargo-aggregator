export interface DateRange {
  begin: string
  end: string
}

export interface KeyValue {
  key: number
  value: string
}

export interface Organization {
  id: number
  orgId: string
  name: string
}

export interface Author {
  id: number
  name: string
  surname: string
  patronymic: string
}

export interface Address {
  id: number
  fullAddress: string
  region: KeyValue
  settlement: KeyValue
  timeZoneId: string
}

export interface RoutePoint {
  id: number
  period: DateRange
  localPeriod: DateRange
  address: Address
  timeZoneId: string
}

export interface CargoType {
  id: number
  name: string
}

export interface ContactInfo {
  name: string
  contactName?: string
  contactPhone?: string
  contactEmails: string[]
}

export interface Delivery {
  id: number
  name: string
  cargoType: CargoType
  sender: ContactInfo
  receiver: ContactInfo
}

export interface VehicleRequirement {
  id: number
  vehicleType: number
  tonnageKg: number
  volumeCm: number
}

export interface Route {
  id: number
  name: string
  requirement: VehicleRequirement
  points: RoutePoint[]
  deliveries: Delivery[]
}

export interface ShipmentInfo {
  id: number
  name: string
  beginDate: DateRange
  localBeginDate: DateRange
  routes: Route[]
}

export interface Bid {
  id: number
  member?: Organization
  timestamp: string
  userLocalTimestamp: string
  value: number
  arrival?: DateRange
  localArrival?: DateRange
  author?: Author
  comment?: string
  timeZoneId: string
}

export interface CancellationInfo {
  reason: string
  date: string
  userLocalDate: string
  cancelledFromStatus: number
  user: Author
}

export interface MemberShipmentLot {
  id: number
  organizer: Organization
  winnerBid?: Bid
  status: number
  type: number
  activity: DateRange
  userLocalActivity: DateRange
  step: number
  isPercentStepType: boolean
  startPrice: number
  currency: number
  withVAT?: boolean
  vat?: number
  rebiddingIntervalSec: number
  showBestBid: boolean
  creationTimestamp: string
  userLocalCreationTimestamp: string
  isPercentBidLimits: boolean
  requestedValues: number[]
  biddingValueTypePriority: number
  arrivalDateLimits?: DateRange
  localArrivalDateLimits?: DateRange
  arrivalDateStepMinutes: number
  shipmentInfo: ShipmentInfo
  ownBids: Bid[]
  bidCount: number
  bestBid?: Bid
  ownLatestBid?: Bid
  cancellationInfo?: CancellationInfo
  isShipmentObtained: boolean
  showBidRating: boolean
  bidRating?: number
  englishAuctionIntervalInSeconds?: number
  englishAuctionCurrentPrice?: number
  isStartPriceDefinedByMembers: boolean
  isMinNonStrictStepDefined: boolean
  isTPartnerBidding: boolean
  tPartnerId: number
  biddingNumber?: string
  isEarlyClosingAvailable: boolean
  canBeProlongedAfterActivityEnd: boolean
  prolongAfterActivityEndLimit?: number
  prolongedAfterActivityEndCount?: number
}

// --- Tradable Shipments (detailed data) ---

export interface TradableAddress {
  timeZoneId: string
  building?: string
  additionalInfo?: string
  latitude?: number
  longitude?: number
  country?: string
  region?: string
  district?: string
  settlement?: string
  street?: string
}

export interface TradableStore {
  id: number
  code: string
  name: string
}

export interface ArrivalDeparture {
  localOrganizerDate?: string
  localTransporterDate?: string
  organizerDate?: string
  transporterDate?: string
  organizerComment?: string
  transporterComment?: string
  timeZoneId?: string
}

export interface TradableRoutePoint {
  index: number
  localPeriodBegin: string
  localPeriodEnd: string
  periodBegin: string
  periodEnd: string
  comment?: string
  id: number
  arrival?: ArrivalDeparture
  departure?: ArrivalDeparture
  store?: TradableStore
  address: TradableAddress
}

export interface CostInfo {
  currency: number
  amount: number
  withVAT?: boolean
  vat?: number
}

export interface TradableDelivery {
  id: number
  cargoType: CargoType
  name: string
  packageCount?: number
  packageType?: number
  fromPointIndex?: number
  toPointIndex?: number
  sender?: string
  receiver?: string
  owner?: string
  cost?: CostInfo
  length?: number
  width?: number
  height?: number
  volumeCm?: number
  weight?: number
  temperatureMin?: number
  temperatureMax?: number
  requirements?: number[]
  comment?: string
  insurance?: boolean
  receiverContactName?: string
  receiverContactPhone?: string
  receiverContactEmails?: string[]
  senderContactName?: string
  senderContactPhone?: string
  senderContactEmails?: string[]
  netWeight?: number
  cargoCode?: string
}

export interface TradableRoute {
  id: number
  name: string
  comment?: string
  carriageType?: number
  vehicleType: number
  service?: number
  tonnageKg: number
  volumeCm: number
  temperatureMin?: number
  temperatureMax?: number
  points: TradableRoutePoint[]
  deliveries: TradableDelivery[]
  transporter?: { id: number; orgId: string; name: string }
  driver?: { id: number; name: string }
  vehicle?: { id: number; name: string }
  trailers?: { id: number; name: string }[]
  shippingRequirements?: number[]
  shippingAdditionalServices?: number[]
  docs?: number[]
}

export interface TradableLotInfo {
  id: number
  biddingType: number
  activityStart: string
  activityEnd: string
  userLocalActivityStart: string
  userLocalActivityEnd: string
  isClosed: boolean
}

export interface TradableShipment {
  id: number
  name: string
  comment?: string
  status: number
  routes: TradableRoute[]
  organizer: Organization
  lotInfo?: TradableLotInfo
  contract?: { id: number; number: string }
  finalPrice?: CostInfo
  startPrice?: CostInfo
  payer?: { id: number; name: string }
}

export interface TradableShipmentResponse {
  result: {
    items: TradableShipment[]
  }
}

export interface PagedResponse<T> {
  result: {
    items: T[]
    total: number
  }
}

export interface MemberLotsFilters {
  beginDateFrom?: string
  beginDateTo?: string
  biddingStatuses?: number[]
  name?: string
  from?: string
  to?: string
  vehicleTypes?: number[]
  carriageType?: number
  tonnageFrom?: number
  tonnageTo?: number
  volumeFrom?: number
  volumeTo?: number
  organizerOrgIds?: string[]
  withParticipationOnly?: boolean
  onlyTops?: boolean
  offset?: number
  limit?: number
  sortField?: number
  sortDirection?: number
}
