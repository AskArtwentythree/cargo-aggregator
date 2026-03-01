import { getAccessToken } from "@/lib/auth"

const LOGINET_BASE_URL = "https://loginet.ru"

export class LoginetApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message)
    this.name = "LoginetApiError"
  }
}

export async function loginetFetch<T>(
  path: string,
  params?: Record<string, string | string[] | undefined>
): Promise<T> {
  const token = await getAccessToken()
  if (!token) {
    throw new LoginetApiError("Не авторизован", 401)
  }

  const url = new URL(path, LOGINET_BASE_URL)

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined) continue
      if (Array.isArray(value)) {
        for (const v of value) {
          url.searchParams.append(key, v)
        }
      } else {
        url.searchParams.set(key, value)
      }
    }
  }

  console.log(`[Loginet API] → GET ${url.toString()}`)

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  })

  console.log(`[Loginet API] ← ${response.status} ${response.statusText} (${url.pathname})`)

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "")
    console.error(`[Loginet API] Error body: ${errorBody}`)
    throw new LoginetApiError(
      `Loginet API error: ${response.status} ${errorBody}`,
      response.status
    )
  }

  return response.json()
}
