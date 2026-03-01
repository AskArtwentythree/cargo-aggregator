import { NextRequest, NextResponse } from "next/server"
import { loginetFetch, LoginetApiError } from "@/lib/loginet-api"
import type { TradableShipmentResponse } from "@/lib/types/loginet"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const ids = searchParams.getAll("ids")

    if (ids.length === 0) {
      return NextResponse.json(
        { error: "ids parameter is required" },
        { status: 400 }
      )
    }

    const data = await loginetFetch<TradableShipmentResponse>(
      "/api/v1/tradableshipments",
      { ids }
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
