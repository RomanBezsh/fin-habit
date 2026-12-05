import { Outlet } from 'react-router'

import { BottomNavigation } from '@/widgets/bottom-navigation'

export function AppLayout() {
    return (
        <div className="flex h-dvh flex-col bg-background text-foreground">
            <main className="min-h-0 flex-1 overflow-y-auto p-4">
                <Outlet />
            </main>

            <BottomNavigation />
        </div>
    )
}
