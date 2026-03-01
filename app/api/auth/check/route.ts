import { NextResponse } from "next/server"
import { getAccessToken } from "@/lib/auth"

export async function GET() {
  const token = await getAccessToken()

  if (!token) {
    return NextResponse.json(
      { authenticated: false, error: "Токен отсутствует" },
      { status: 401 }
    )
  }

  try {
    const res = await fetch("https://loginet.ru/api/v2/orders?take=1", {
      headers: { Authorization: `Bearer ${token}` },
    })

    if (res.ok) {
      return NextResponse.json({
        authenticated: true,
        status: res.status,
        message: "Токен валиден, доступ к API есть",
      })
    }

    return NextResponse.json({
      authenticated: false,
      status: res.status,
      error: "Токен невалиден или истёк",
    })
  } catch {
    return NextResponse.json({
      authenticated: false,
      error: "Не удалось подключиться к Loginet API",
    })
  }
}
