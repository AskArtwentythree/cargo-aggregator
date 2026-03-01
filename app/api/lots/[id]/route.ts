import { NextRequest, NextResponse } from "next/server"
import { loginetFetch, LoginetApiError } from "@/lib/loginet-api"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await loginetFetch(`/api/v1/shipmentlots/${id}`)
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
