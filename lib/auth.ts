import { cookies } from "next/headers"

export interface TokenResponse {
  access_token: string
  token_type: string
  expires_in: number
  refresh_token?: string
  scope?: string
}

export interface AuthError {
  error: string
  error_description?: string
}

const TOKEN_COOKIE = "loginet_token"
const REFRESH_COOKIE = "loginet_refresh"
const TOKEN_EXPIRY_COOKIE = "loginet_expiry"

export async function getTokenFromLoginet(
  username: string,
  password: string
): Promise<TokenResponse> {
  const clientId = process.env.LOGINET_CLIENT_ID!
  const clientSecret = process.env.LOGINET_CLIENT_SECRET!
  const tokenUrl = process.env.LOGINET_TOKEN_URL!

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64"
  )

  const body = new URLSearchParams({
    grant_type: "password",
    username,
    password,
    scope: "openid email profile offline_access",
  })

  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      errorData.error_description || errorData.error || "Ошибка авторизации"
    )
  }

  return response.json()
}

export async function setAuthCookies(tokenData: TokenResponse) {
  const cookieStore = await cookies()
  const maxAge = tokenData.expires_in || 3600

  cookieStore.set(TOKEN_COOKIE, tokenData.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  })

  if (tokenData.refresh_token) {
    cookieStore.set(REFRESH_COOKIE, tokenData.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    })
  }

  cookieStore.set(TOKEN_EXPIRY_COOKIE, String(Date.now() + maxAge * 1000), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  })
}

export async function getAccessToken(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get(TOKEN_COOKIE)?.value ?? null
}

export async function clearAuthCookies() {
  const cookieStore = await cookies()
  cookieStore.delete(TOKEN_COOKIE)
  cookieStore.delete(REFRESH_COOKIE)
  cookieStore.delete(TOKEN_EXPIRY_COOKIE)
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await getAccessToken()
  return token !== null
}
