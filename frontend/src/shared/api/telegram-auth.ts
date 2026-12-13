type TelegramWindow = Window & { Telegram?: { WebApp?: { initData: string } } }
type CurrentUser = { firstName: string; accessToken: string }

let currentUser: Promise<CurrentUser> | undefined

async function signIn(initData: string): Promise<CurrentUser> {
    const baseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
    const login = await fetch(`${baseUrl}/api/auth/telegram`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData }),
    })
    if (!login.ok) throw new Error('Telegram sign-in failed')

    const { accessToken } = await login.json() as { accessToken: string }
    const profile = await fetch(`${baseUrl}/api/users/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!profile.ok) throw new Error('Could not load the signed-in user')

    return { firstName: (await profile.json()).firstName, accessToken }
}

export async function getTelegramUser(): Promise<CurrentUser | undefined> {
    const initData = (window as TelegramWindow).Telegram?.WebApp?.initData
    if (!initData) return undefined

    currentUser ??= signIn(initData).catch((error: unknown) => {
        currentUser = undefined
        throw error
    })

    return currentUser
}
