import { BookOpen, House, UserRound, Wallet } from 'lucide-react'

export const navigationItems = [
    { path: '/', label: 'Головна', icon: House },
    { path: '/transactions', label: 'Навчання', icon: BookOpen },
    { path: '/analytics', label: 'Фінанси', icon: Wallet },
    { path: '/profile', label: 'Профіль', icon: UserRound },
] as const
