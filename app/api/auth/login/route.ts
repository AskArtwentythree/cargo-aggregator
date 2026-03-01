import { NextRequest, NextResponse } from "next/server"
import { getTokenFromLoginet, setAuthCookies } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json(
        { error: "Введите логин и пароль" },
        { status: 400 }
      )
    }

    const tokenData = await getTokenFromLoginet(username, password)
    await setAuthCookies(tokenData)

    return NextResponse.json({ success: true })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Ошибка авторизации"
    return NextResponse.json({ error: message }, { status: 401 })
  }
}
