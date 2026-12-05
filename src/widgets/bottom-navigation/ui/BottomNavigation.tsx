import { NavLink } from 'react-router'

import { cn } from '@/shared/lib/utils'

import { navigationItems } from '../config/navigation'

export function BottomNavigation() {
    return (
        <nav aria-label="Основна навігація" className="shrink-0 border-t border-border bg-background">
            <div className="grid h-[76px] grid-cols-4">
                {navigationItems.map(({ path, label, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === '/'}
                        className={({ isActive }) => cn(
                            'flex flex-col items-center gap-0.5 pt-2',
                            'font-navigation text-[11px] font-semibold leading-normal',
                            'text-muted-foreground transition-colors duration-200',
                            isActive ? 'text-primary' : 'hover:text-primary',
                        )}
                    >
                        {({ isActive }) => (
                            <>
                                <span
                                    className={cn(
                                        'flex h-8 w-14 items-center justify-center rounded-[12px]',
                                        isActive && 'bg-soft',
                                    )}
                                >
                                    <Icon size={24} strokeWidth={2} aria-hidden="true" />
                                </span>
                                <span>{label}</span>
                            </>
                        )}
                    </NavLink>
                ))}
            </div>
        </nav>
    )
}
