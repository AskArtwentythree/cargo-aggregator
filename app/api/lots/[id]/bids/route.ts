import { NextRequest, NextResponse } from "next/server"
import { loginetFetch, LoginetApiError } from "@/lib/loginet-api"
import type { Bid, PagedResponse } from "@/lib/types/loginet"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = request.nextUrl
    const queryParams: Record<string, string | undefined> = {}

    for (const key of ["offset", "limit", "sortField", "sortDirection"]) {
      const val = searchParams.get(key)
      if (val) queryParams[key] = val
    }

    const data = await loginetFetch<PagedResponse<Bid>>(
      `/api/v1/lots/${id}/bids`,
      queryParams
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
