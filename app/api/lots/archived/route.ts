import { NextRequest, NextResponse } from "next/server"
import { loginetFetch, LoginetApiError } from "@/lib/loginet-api"
import type { MemberShipmentLot, PagedResponse } from "@/lib/types/loginet"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const params: Record<string, string | string[] | undefined> = {}

    const singleKeys = [
      "beginDateFrom", "beginDateTo", "name", "from", "to",
      "carriageType", "tonnageFrom", "tonnageTo", "volumeFrom", "volumeTo",
      "withParticipationOnly", "onlyTops", "offset", "limit",
      "sortField", "sortDirection",
    ]

    for (const key of singleKeys) {
      const val = searchParams.get(key)
      if (val) params[key] = val
    }

    const arrayKeys = ["biddingStatuses", "vehicleTypes", "organizerOrgIds"]
    for (const key of arrayKeys) {
      const vals = searchParams.getAll(key)
      if (vals.length > 0) params[key] = vals
    }

    const data = await loginetFetch<PagedResponse<MemberShipmentLot>>(
      "/api/v1/membershipmentlots/archived",
      params
    )

    return NextResponse.json(data)
  } catch (error) {
    if (error instanceof LoginetApiError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      )
    }
    return NextResponse.json(
      { error: "Внутренняя ошибка сервера" },
      { status: 500 }
    )
  }
}
