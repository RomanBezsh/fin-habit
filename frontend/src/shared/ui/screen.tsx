import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'

import { cn } from '@/shared/lib/utils'
import { Button } from './button'

export function Screen({ title, description, children, footer }: {
    title?: string
    description?: string
    children: ReactNode
    footer?: ReactNode
}) {
    return (
        <div className="flex min-h-full flex-col pt-1">
            {title && <header className="mb-7">
                <h1 className="text-page-title">{title}</h1>
                {description && <p className="mt-1 text-body text-muted-foreground">{description}</p>}
            </header>}
            <div className="grid gap-3">{children}</div>
            {footer && <footer className="mt-auto grid gap-2.5 pt-8 pb-4">{footer}</footer>}
        </div>
    )
}

export function Panel({ children, tone = 'white', className }: {
    children: ReactNode
    tone?: 'white' | 'dark' | 'soft' | 'gold'
    className?: string
}) {
    return <div className={cn('rounded-card-accent p-4', {
        white: 'bg-card', dark: 'bg-dark-green text-white', soft: 'bg-soft', gold: 'bg-gold dark:bg-card',
    }[tone], className)}>{children}</div>
}

export function Meter({ value, label, dark = false }: { value: number; label: string; dark?: boolean }) {
    return <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}
        className={cn('h-progress overflow-hidden rounded-full', dark ? 'bg-[#21694c]' : 'bg-border')}>
        <div className={cn('h-full rounded-full', dark ? 'bg-lime' : 'bg-primary')} style={{ width: `${value}%` }} />
    </div>
}

export function ScreenLink({ to, children, secondary = false }: { to: string; children: ReactNode; secondary?: boolean }) {
    return <Button size="primary" nativeButton={false} render={<Link to={to} />}
        className={cn('w-full', secondary && 'bg-soft text-primary hover:bg-soft/75')}>{children}</Button>
}

export function ListItem({ index, title, detail, to, onClick, selected }: {
    index: string
    title: string
    detail?: string
    to?: string
    onClick?: () => void
    selected?: boolean
}) {
    const className = cn('flex min-h-[76px] w-full items-center gap-3.5 rounded-card bg-card px-3 text-left', selected && 'ring-2 ring-inset ring-primary')
    const content = <>
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-soft text-section-title text-primary">{index}</span>
        <span className="flex-1">
            <span className="block leading-5 font-semibold">{title}</span>
            {detail && <span className="mt-1 block text-caption text-muted-foreground">{detail}</span>}
        </span>
        {(to || onClick) && <ChevronRight className="mr-1 size-4 text-muted-foreground" aria-hidden="true" />}
    </>
    if (to) return <Link to={to} className={className}>{content}</Link>
    if (onClick) return <button type="button" aria-pressed={selected} onClick={onClick} className={className}>{content}</button>
    return <div className={className}>{content}</div>
}

export function Choices({ options, value, onChange }: { options: string[]; value: number; onChange: (value: number) => void }) {
    return <div className="grid gap-2.5">{options.map((option, index) => (
        <button key={option} type="button" aria-pressed={value === index} onClick={() => onChange(index)}
            className={cn('flex min-h-16 items-center gap-3 rounded-card bg-card px-3.5 text-left text-body font-semibold', value === index && 'ring-2 ring-inset ring-primary')}>
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-soft text-caption text-primary">{'ABCD'[index]}</span>
            {option}
        </button>
    ))}</div>
}
