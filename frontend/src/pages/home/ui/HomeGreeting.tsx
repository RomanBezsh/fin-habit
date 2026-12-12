import { useEffect, useState } from 'react'

import { getTelegramUser } from '@/shared/api/telegram-auth'

export function HomeGreeting() {
    const [firstName, setFirstName] = useState<string>()
    const [signInFailed, setSignInFailed] = useState(false)

    useEffect(() => {
        let active = true

        void getTelegramUser()
            .then((user) => {
                if (active) setFirstName(user?.firstName)
            })
            .catch(() => {
                if (active) setSignInFailed(true)
            })

        return () => { active = false }
    }, [])

    return (
        <header>
            <p className="text-sm/[17px] text-muted-foreground">
                {firstName ? `Вітаємо, ${firstName}! 👋` : 'Вітаємо! 👋'}
            </p>
            {signInFailed && (
                <p role="status" className="mt-1 text-sm text-muted-foreground">
                    Не вдалося увійти. Відкрийте застосунок у Telegram ще раз.
                </p>
            )}
            <h1 className="mt-1.5 text-[32px]/[39px] font-semibold">
                Маленькі кроки.<br />
                Великі зміни.
            </h1>
        </header>
    )
}
