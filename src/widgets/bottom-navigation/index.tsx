import {NavLink} from "react-router";

const navigationItems = [
    { path: '/', label: 'Головна' },
    { path: '/transactions', label: 'Історія' },
    { path: '/analytics', label: 'Аналітика' },
    { path: '/profile', label: 'Профіль' },
]

export function BottomNavigation() {
    return (
        <nav className="grid grid-cols-4 border-t bg-background p-2">
            {navigationItems.map(({ path, label }) => (
                <NavLink
                    key={path}
                    to={path}
                    end={path === '/'}
                    className={({ isActive }) =>
                        `flex items-center justify-center rounded-lg py-3 text-xs ${
                            isActive
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground'
                        }`
                    }
                >
                    {label}
                </NavLink>
            ))}
        </nav>
    )
}