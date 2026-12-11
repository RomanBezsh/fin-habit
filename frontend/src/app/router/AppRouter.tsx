import { Navigate, Route, Routes } from 'react-router'

import { AppLayout } from '@/app/layouts/AppLayout'

import { HomePage } from '@/pages/home'
import { TransactionsPage } from '@/pages/transactions'
import { AnalyticsPage } from '@/pages/analytics'
import { ProfilePage } from '@/pages/profile'

export function AppRouter() {
    return (
        <Routes>
            <Route element={<AppLayout />}>
                <Route index element={<HomePage />} />

                <Route
                    path="transactions"
                    element={<TransactionsPage />}
                />

                <Route
                    path="analytics"
                    element={<AnalyticsPage />}
                />

                <Route
                    path="profile"
                    element={<ProfilePage />}
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />
            </Route>
        </Routes>
    )
}