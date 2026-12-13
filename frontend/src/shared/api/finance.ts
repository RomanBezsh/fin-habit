import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getTelegramUser } from './telegram-auth'

export type Operation = {
    id: string; type: 'expense' | 'income'; amount: number; date: string; category: string; comment: string
}
export type Goal = { id: string; title: string; target: number; saved: number; contribution: number }
type Totals = { year: number; month: number; income: number; expense: number }
type Ledger = { operations: Operation[]; goals: Goal[] }
type Overview = Ledger & { trend: Totals[] }
type Change = { kind: 'operations'; item: Operation } | { kind: 'goals'; item: Goal }
type Action = Change & { remove?: boolean }

const endpoint = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '') + '/api/finance'
const guestKey = 'finhabit.guest.finance.v1'
const queryKey = ['finance']
export const today = () => new Date().toLocaleDateString('sv-SE')
export const cents = (n: number) => Math.round(n * 100)
export const monthOf = (value: string | null) =>
    value && /^(19\d\d|[2-9]\d{3})-(0[1-9]|1[0-2])$/.test(value) && !value.startsWith('9999')
        ? value : today().slice(0, 7)

export function shift(month: string, delta: number) {
    const [year, m] = month.split('-').map(Number)
    return new Date(Date.UTC(year, m - 1 + delta, 1)).toISOString().slice(0, 7)
}

export function totals(entries: Operation[]) {
    const sums = { expense: 0, income: 0 }
    for (const entry of entries) sums[entry.type] += cents(entry.amount)
    return { expense: sums.expense / 100, income: sums.income / 100 }
}

// Keep legacy browser data intact. Skip only a full matching seed prefix.
function readGuest(): Ledger {
    const current = localStorage.getItem(guestKey)
    if (current) return JSON.parse(current)
    const ops: Operation[] = JSON.parse(localStorage.getItem('finhabit.operations') ?? '[]')
    const goals: (Goal & { initial: number })[] = JSON.parse(localStorage.getItem('finhabit.goals') ?? '[]')
    const seeded = ['Зарплата', 'Житло', 'Продукти', 'Транспорт', 'Інше'].every((category, i) => {
        const row = ops[i]
        return row?.category === category && row.amount === [30000, 8000, 5000, 3000, 2000][i]
            && row.date === '2026-12-01' && row.comment === '' && row.type === (i ? 'expense' : 'income')
    })
    const exampleGoals = goals[0]?.title === 'Фінансова подушка' && goals[0].target === 54000 && goals[0].initial === 15000
        && goals[1]?.title === 'Новий ноутбук' && goals[1].target === 32000 && goals[1].initial === 8000
    return {
        operations: ops.slice(seeded ? 5 : 0).map((o, i) => ({ ...o, id: 'op-' + i })).reverse(),
        goals: goals.slice(exampleGoals ? 2 : 0).map((g, i) => ({
            id: 'goal-' + i, title: g.title, target: g.target, saved: g.initial, contribution: 0,
        })),
    }
}

function guestOverview(month: string): Overview {
    const ledger = readGuest()
    const entriesFor = (value: string) => ledger.operations.filter(o => o.date.startsWith(value))
    return {
        goals: ledger.goals,
        operations: entriesFor(month).sort((a, b) => b.date.localeCompare(a.date)),
        trend: Array.from({ length: 5 }, (_, i) => {
            const value = shift(month, i - 5)
            const [year, m] = value.split('-').map(Number)
            return { year, month: m, ...totals(entriesFor(value)) }
        }),
    }
}

function updateGuest(change: Action) {
    const ledger = readGuest()
    const { item, kind } = change
    const rows = ledger[kind]
    const i = rows.findIndex(row => row.id === item.id)
    if (item.id && i < 0) throw new Error('Missing item')
    if (change.remove) rows.splice(i, 1)
    else if (i >= 0) rows[i] = item
    else if (change.kind === 'operations') ledger.operations.unshift({ ...change.item, id: crypto.randomUUID() })
    else ledger.goals.push({ ...change.item, id: crypto.randomUUID() })
    localStorage.setItem(guestKey, JSON.stringify(ledger))
}

export function useFinance(month: string) {
    return useQuery({
        queryKey: [...queryKey, month], retry: 1,
        queryFn: async () => {
            const user = await getTelegramUser()
            if (!user) return { ...guestOverview(month), guest: true }
            const res = await fetch(endpoint + '?month=' + month, {
                headers: { Authorization: 'Bearer ' + user.accessToken },
            })
            if (!res.ok) throw new Error('Finance API ' + res.status)
            return { ...await res.json() as Overview, guest: false }
        },
    })
}

export function useFinanceChange() {
    const client = useQueryClient()
    return useMutation({
        mutationFn: async (change: Action) => {
            const user = await getTelegramUser()
            if (!user) return updateGuest(change)
            const { item, kind, remove } = change
            const res = await fetch(endpoint + '/' + kind + (item.id ? '/' + item.id : ''), {
                method: remove ? 'DELETE' : item.id ? 'PUT' : 'POST',
                headers: { Authorization: 'Bearer ' + user.accessToken, 'Content-Type': 'application/json' },
                body: remove ? undefined : JSON.stringify(item),
            })
            if (!res.ok) throw new Error('Finance API ' + res.status)
        },
        onSuccess: () => client.invalidateQueries({ queryKey }),
    })
}
