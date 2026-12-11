import { Navigate, Route, Routes } from 'react-router'

import { AppLayout } from '@/app/layouts/AppLayout'
import { HomePage } from '@/pages/home'
import { TransactionsPage } from '@/pages/transactions'
import { AnalyticsPage } from '@/pages/analytics'
import { ProfilePage } from '@/pages/profile'
import { LessonCompletePage, LessonPage, ModulePage } from '@/pages/transactions/Academy'
import { CalculatorPage, CalculatorsPage, FinancePage, GoalsPage, NewGoalPage, OperationPage } from '@/pages/analytics/Finance'
import { AchievementsPage, SettingsPage } from '@/pages/profile/Profile'
import { ScenarioPage, SimulatorPage } from '@/pages/home/ui/Simulator'
import { ConnectionErrorPage, OnboardingGoalPage, OnboardingResultPage, OnboardingTestPage, WelcomePage } from '@/pages/home/ui/Onboarding'

export function AppRouter() {
    return (
        <Routes>
            <Route element={<AppLayout />}>
                <Route index element={<HomePage />} />
                <Route path="transactions" element={<TransactionsPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="analytics/empty" element={<FinancePage empty />} />
                <Route path="profile" element={<ProfilePage />} />
            </Route>
            <Route element={<AppLayout back="/" />}>
                <Route path="simulator" element={<SimulatorPage />} />
            </Route>
            <Route element={<AppLayout back="/transactions" />}>
                <Route path="transactions/module/:moduleId" element={<ModulePage />} />
            </Route>
            <Route element={<AppLayout back="/analytics" />}>
                <Route path="analytics/goals" element={<GoalsPage />} />
                <Route path="analytics/calculators" element={<CalculatorsPage />} />
            </Route>
            <Route element={<AppLayout back="/profile" />}>
                <Route path="profile/achievements" element={<AchievementsPage />} />
                <Route path="profile/settings" element={<SettingsPage />} />
            </Route>
            <Route element={<AppLayout navigation={false} back={2} />}>
                <Route path="transactions/module/:moduleId/lesson/:lessonId" element={<LessonPage />} />
            </Route>
            <Route element={<AppLayout navigation={false} back={1} />}>
                <Route path="transactions/module/:moduleId/lesson/:lessonId/quiz" element={<LessonPage quiz />} />
                <Route path="transactions/module/:moduleId/lesson/:lessonId/complete" element={<LessonCompletePage />} />
                <Route path="simulator/:scenarioId" element={<ScenarioPage />} />
                <Route path="simulator/:scenarioId/result" element={<ScenarioPage result />} />
                <Route path="analytics/operation" element={<OperationPage />} />
                <Route path="analytics/goals/new" element={<NewGoalPage />} />
                <Route path="analytics/calculators/credit" element={<CalculatorPage kind="credit" />} />
                <Route path="analytics/calculators/deposit" element={<CalculatorPage kind="deposit" />} />
                <Route path="analytics/calculators/compound" element={<CalculatorPage kind="compound" />} />
                <Route path="analytics/calculators/inflation" element={<CalculatorPage kind="inflation" />} />
            </Route>
            <Route element={<AppLayout navigation={false} />}>
                <Route path="onboarding" element={<WelcomePage />} />
            </Route>
            <Route element={<AppLayout navigation={false} back="/onboarding" />}>
                <Route path="onboarding/goal" element={<OnboardingGoalPage />} />
            </Route>
            <Route element={<AppLayout navigation={false} back="/onboarding/goal" />}>
                <Route path="onboarding/test" element={<OnboardingTestPage />} />
            </Route>
            <Route element={<AppLayout navigation={false} back="/onboarding/test" />}>
                <Route path="onboarding/result" element={<OnboardingResultPage />} />
            </Route>
            <Route element={<AppLayout navigation={false} back="/" />}>
                <Route path="connection-error" element={<ConnectionErrorPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}
