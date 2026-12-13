import { useEffect } from 'react'
import { backButton, useSignal } from '@tma.js/sdk-react'
import { ArrowLeft } from 'lucide-react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'

import { BottomNavigation } from '@/widgets/bottom-navigation'

export function AppLayout({ back, navigation = true }: { back?: string | number; navigation?: boolean }) {
    const { pathname, search } = useLocation()
    const navigate = useNavigate()
    const nativeBack = useSignal(backButton.isMounted)
    const destination = typeof back === 'number' ? pathname.split('/').slice(0, -back).join('/') : back

    const month = new URLSearchParams(search).get('month')
    const backPath = destination?.startsWith('/analytics') && month
        ? destination + '?month=' + encodeURIComponent(month) : destination

    useEffect(() => {
        if (!nativeBack) return
        if (!backPath) {
            backButton.hide()
            return
        }
        const unsubscribe = backButton.onClick(() => navigate(backPath, { replace: true }))
        backButton.show()
        return () => {
            unsubscribe()
            backButton.hide()
        }
    }, [backPath, nativeBack, navigate])

    return (
        <div className="mx-auto flex h-dvh max-w-lg flex-col bg-background text-foreground">
            <main key={pathname} className="page-transition min-h-0 flex-1 overflow-y-auto px-page py-4">
                {backPath && !nativeBack && (
                    <Link to={backPath} replace className="mb-2 inline-flex min-h-10 items-center gap-1.5 text-body font-semibold text-primary">
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Назад
                    </Link>
                )}
                <Outlet />
            </main>

            {navigation && <BottomNavigation />}
        </div>
    )
}
