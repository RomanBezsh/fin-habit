import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { cents, monthOf, shift, today, totals, useFinance, useFinanceChange, type Goal, type Operation } from '@/shared/api/finance'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Meter, Panel, Screen, ScreenLink } from '@/shared/ui/screen'

type Data = NonNullable<ReturnType<typeof useFinance>['data']>
const format = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
const money = (n: number) => format.format(n).replace(/,00$/, '') + ' ₴'
const dateLabel = (month: string, short = false) => {
    const date = new Date(month + '-01T12:00:00')
    const label = date.toLocaleDateString('uk-UA', { month: short ? 'short' : 'long', year: short ? undefined : 'numeric' })
    return label[0].toUpperCase() + label.slice(1)
}
const categories = {
    expense: ['Продукти', 'Житло', 'Транспорт', 'Кафе', 'Здоров’я', 'Навчання', 'Одяг', 'Зв’язок', 'Дозвілля', 'Допомога', 'Інше'],
    income: ['Зарплата', 'Стипендія', 'Підробіток', 'Подарунки', 'Соціальні виплати', 'Інше'],
}
const home = (month: string) => '/analytics?month=' + month
const toGoals = (month: string) => '/analytics/goals?month=' + month
const useMonth = () => monthOf(useSearchParams()[0].get('month'))

function Status({ query }: { query: ReturnType<typeof useFinance> }) {
    if (!query.isError) return <p role="status">Завантажуємо фінанси…</p>
    return <Panel><p role="alert">Не вдалося отримати записи. Перевір з’єднання або відкрий застосунок знову.</p>
        <Button className="mt-3" onClick={() => query.refetch()}>Повторити</Button></Panel>
}

function Months({ month }: { month: string }) {
    const navigate = useNavigate()
    return <div className="flex items-center justify-between">
        <Link aria-label="Попередній місяць" className="rounded-full bg-card p-2" to={home(shift(month, -1))} replace><ChevronLeft /></Link>
        <label className="relative rounded font-semibold focus-within:ring-2">{dateLabel(month)}
            <input aria-label="Вибрати місяць" type="month" min="1900-01" max="9998-12" value={month}
                className="absolute inset-0 w-full cursor-pointer opacity-0"
                onClick={event => event.currentTarget.showPicker?.()}
                onChange={e => e.target.value && navigate(home(monthOf(e.target.value)), { replace: true })} />
        </label>
        <Link aria-label="Наступний місяць" className="rounded-full bg-card p-2" to={home(shift(month, 1))} replace><ChevronRight /></Link>
    </div>
}

function Trend({ month, data }: { month: string; data: Data }) {
    const bars = Array.from({ length: 6 }, (_, i) => {
        const key = shift(month, i - 5)
        const [year, m] = key.split('-').map(Number)
        const previous = data.trend.find(row => row.year === year && row.month === m)
        const values = i === 5 ? totals(data.operations) : previous ?? { income: 0, expense: 0 }
        return { key, ...values }
    })
    const max = Math.max(0.01, ...bars.flatMap(row => [row.income, row.expense]))
    const prior = bars[4]
    return <Panel>
        <h2 className="text-section-title">Динаміка за 6 місяців</h2>
        <div className="mt-3 flex gap-4 text-caption">
            <span><span className="text-income">●</span> Доходи</span>
            <span><span className="text-expense">●</span> Витрати</span>
        </div>
        <div className="mt-4 grid grid-cols-6 gap-1">
            {bars.map(b => <Link key={b.key} to={home(b.key)} replace
                aria-label={dateLabel(b.key) + ', доходи ' + money(b.income) + ', витрати ' + money(b.expense)}
                className={'rounded-lg text-center text-caption ' + (month === b.key ? 'bg-soft font-bold' : '')}>
                <div className="flex h-24 items-end justify-center gap-1 border-b py-1">
                    {(['income', 'expense'] as const).map(type => <span key={type}
                        className={'w-2.5 rounded-t ' + (type === 'income' ? 'bg-income' : 'bg-expense')}
                        style={{ height: b[type] ? Math.max(2, 100 * b[type] / max) + '%' : 0 }} />)}
                </div>
                <div className="py-1.5">{dateLabel(b.key, true)}</div>
            </Link>)}
        </div>
        <p className="mt-3 text-caption text-muted-foreground">Зміна до попереднього місяця за внесеними операціями</p>
        <div className="mt-1 flex flex-wrap justify-between gap-1 text-body">
            {(['income', 'expense'] as const).map(key => {
                const delta = (cents(bars[5][key]) - cents(prior[key])) / 100
                return <span key={key}>{key === 'income' ? 'Доходи' : 'Витрати'} <strong>{delta > 0 ? '+' : ''}{money(delta)}</strong></span>
            })}
        </div>
    </Panel>
}

function Breakdown({ entries }: { entries: Operation[] }) {
    const [type, select] = useState<Operation['type']>('expense')
    const groups = new Map<string, number>()
    for (const row of entries) {
        if (row.type === type) groups.set(row.category, (groups.get(row.category) ?? 0) + cents(row.amount))
    }
    const total = cents(totals(entries)[type])
    return <Panel>
        <h2 className="text-section-title">За категоріями</h2>
        <div className="my-3 grid grid-cols-2 gap-1 rounded-xl bg-soft p-1">
            {(['expense', 'income'] as const).map(value => <Button key={value} variant="ghost"
                aria-pressed={type === value} onClick={() => select(value)} className={type === value ? 'bg-card' : ''}>
                {value === 'income' ? 'Доходи' : 'Витрати'}
            </Button>)}
        </div>
        {!total && <p className="text-body text-muted-foreground">Немає записів цього типу.</p>}
        {[...groups].sort((a,b) => b[1] - a[1]).map(([name, value]) => {
            const percent = Math.round(100 * value / total)
            return <div key={name} className="mt-3 grid gap-1.5">
                <div className="flex flex-wrap justify-between text-body"><span className="break-all">{name} · {percent}%</span>
                    <strong>{money(value / 100)}</strong></div>
                <Meter label={name} value={percent} />
            </div>
        })}
    </Panel>
}

function History({ month, entries }: { month: string; entries: Operation[] }) {
    const [type, filter] = useState('all')
    const rows = entries.filter(row => type === 'all' || row.type === type)
    return <>
        <div className="mt-2 flex items-center justify-between gap-2">
            <h2 className="text-section-title">Історія операцій</h2>
            <select className="rounded-lg bg-card p-2 text-body" aria-label="Тип операцій" value={type} onChange={e => filter(e.target.value)}>
                <option value="all">Усі</option><option value="income">Доходи</option><option value="expense">Витрати</option>
            </select>
        </div>
        <Panel className="divide-y py-1">
            {!rows.length && <p className="py-3 text-body">Немає записів цього типу.</p>}
            {rows.map(row => {
                const incoming = row.type === 'income'
                return <Link className="flex flex-wrap items-center gap-2 py-3" key={row.id}
                    to={'/analytics/operation?month=' + month + '&id=' + row.id}>
                    {incoming ? <ArrowDownLeft className="text-income" /> : <ArrowUpRight className="text-expense" />}
                    <div className="min-w-24 flex-1 [overflow-wrap:anywhere]">
                        <strong className="text-body font-semibold">{row.category}</strong>
                        <p className="text-caption text-muted-foreground">{row.date.split('-').reverse().join('.')}{row.comment && ' · ' + row.comment}</p>
                    </div>
                    <strong className={incoming ? 'text-income' : 'text-expense'}>{incoming ? '+' : '−'}{money(row.amount)}</strong>
                    <Pencil size={14} aria-label="Редагувати" />
                </Link>
            })}
        </Panel>
    </>
}

export function FinancePage() {
    const month = useMonth()
    const query = useFinance(month)
    const data = query.data
    if (!data) return <Status query={query} />
    const { income, expense } = totals(data.operations)
    return <Screen title="Мої фінанси" description={data.guest ? 'Гостьовий режим · Записи лише в цьому браузері' : 'Особистий облік · UAH'}>
        <Months month={month} />
        <Panel tone="dark">
            <p className="text-label text-lime">ЗА МІСЯЦЬ · ДОХОДИ МІНУС ВИТРАТИ</p>
            <p className="my-2 break-words text-metric-value">{money((cents(income) - cents(expense)) / 100)}</p>
            <div className="mt-3 flex flex-wrap justify-between gap-3 border-t border-white/20 pt-3">
                <div><p className="text-caption">↙ Доходи</p><strong>{money(income)}</strong></div>
                <div><p className="text-caption">↗ Витрати</p><strong>{money(expense)}</strong></div>
            </div>
        </Panel>
        <ScreenLink to={'/analytics/operation?month=' + month}>+ Додати операцію</ScreenLink>
        {!data.operations.length && <Panel><h2 className="font-semibold">За цей місяць ще немає операцій</h2>
            <p className="mt-1 text-body text-muted-foreground">Додай дохід або витрату, щоб побачити розподіл за категоріями.</p></Panel>}
        <div className="grid grid-cols-2 gap-2.5">
            <Link to={toGoals(month)}><Panel tone="soft" className="h-full">
                <p className="text-label text-primary">ЦІЛІ</p><h3 className="mt-1 text-section-title">{data.goals.length ? 'Мої цілі · ' + data.goals.length : 'Створити ціль'}</h3>
            </Panel></Link>
            <Link to="/analytics/calculators"><Panel tone="gold" className="h-full">
                <p className="text-label text-primary">РОЗРАХУНКИ</p><h3 className="mt-1 text-section-title">Калькулятори</h3>
            </Panel></Link>
        </div>
        {(data.operations.length > 0 || data.trend.some(t => t.expense || t.income)) && <Trend month={month} data={data} />}
        {!!data.operations.length && <>
            <Breakdown entries={data.operations} />
            <History month={month} entries={data.operations} />
        </>}
    </Screen>
}

function Amount({ label, name, value, allowZero }: { label: string; name: string; value?: number; allowZero?: boolean }) {
    return <label className="grid gap-2 text-body">{label}, ₴
        <Input name={name} type="number" inputMode="decimal" min={allowZero ? 0 : 0.01} max={9999999999.99}
            step="0.01" defaultValue={value} placeholder="0,00" required className="h-14 bg-card text-base" />
    </label>
}

function Actions({ edit, label, pending, failed, remove }: {
    edit: boolean; label: string; pending: boolean; failed: boolean; remove: () => void
}) {
    const [confirm, setConfirm] = useState(false)
    return <>
        {failed && <p role="alert" className="text-expense">Не вдалося змінити запис. Перевір з’єднання та спробуй ще раз.</p>}
        {confirm ? <Panel>
            <p className="font-semibold">Видалити запис без можливості відновлення?</p>
            <div className="mt-3 flex gap-2">
                <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirm(false)}>Скасувати</Button>
                <Button type="button" variant="destructive" disabled={pending} onClick={remove}>Так, видалити</Button>
            </div>
        </Panel> : <>
            <Button type="submit" size="primary" disabled={pending}>{pending ? 'Зберігаємо…' : label}</Button>
            {edit && <Button type="button" variant="destructive" disabled={pending} onClick={() => setConfirm(true)}>
                <Trash2 /> Видалити
            </Button>}
        </>}
    </>
}

export function OperationPage() {
    const month = useMonth()
    const id = useSearchParams()[0].get('id')
    const query = useFinance(month)
    if (!query.data) return <Status query={query} />
    const op = query.data.operations.find(o => o.id === id)
    if (id && !op) return <ScreenLink to={home(month)}>Операцію не знайдено · До фінансів</ScreenLink>
    return <OperationForm key={id} op={op} month={month} />
}

function OperationForm({ op, month }: { op?: Operation; month: string }) {
    const navigate = useNavigate()
    const change = useFinanceChange()
    const [type, setType] = useState<Operation['type']>(op?.type ?? 'expense')
    const choices = [...new Set([...categories[type], ...(op?.type === type ? [op.category] : [])])]
    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        const date = String(form.get('date'))
        const item = {
            id: op?.id ?? '', type, amount: Number(form.get('amount')), category: String(form.get('category')),
            date, comment: String(form.get('comment')).trim(),
        }
        change.mutate({ kind: 'operations', item }, { onSuccess: () => navigate(home(date.slice(0, 7)), { replace: true }) })
    }
    return <Screen title={op ? 'Редагувати операцію' : 'Нова операція'}>
        <form onSubmit={save} className="grid gap-5">
            <div className="grid grid-cols-2 gap-2 rounded-card bg-soft p-1.5">
                {(['expense', 'income'] as const).map(kind => <Button key={kind} type="button" variant="ghost"
                    className={type === kind ? 'bg-card text-primary' : ''} aria-pressed={type === kind} onClick={() => setType(kind)}>
                    {kind === 'expense' ? 'Витрата' : 'Дохід'}
                </Button>)}
            </div>
            <Amount label="Сума" name="amount" value={op?.amount} />
            <label className="grid gap-2 text-body">Категорія
                <select key={type} name="category" defaultValue={op?.type === type ? op.category : choices[0]}
                    className="h-14 rounded-card bg-card px-4 text-base font-semibold">
                    {choices.map(c => <option key={c}>{c}</option>)}
                </select>
            </label>
            <label className="grid gap-2 text-body">Коментар
                <Input name="comment" defaultValue={op?.comment} maxLength={300} placeholder="Необов’язково" className="h-14 bg-card" />
            </label>
            <label className="grid gap-2 text-body">Дата
                <Input type="date" name="date" required min="1900-01-01" max="9998-12-31" className="h-14 bg-card"
                    defaultValue={op?.date ?? (today().startsWith(month) ? today() : month + '-01')} />
            </label>
            <Actions label="Зберегти операцію" edit={!!op} pending={change.isPending} failed={change.isError}
                remove={() => op && change.mutate({ kind: 'operations', item: op, remove: true },
                    { onSuccess: () => navigate(home(month), { replace: true }) })} />
        </form>
    </Screen>
}

function goalTerm(goal: Omit<Goal, 'id' | 'title'>) {
    const left = cents(goal.target) - cents(goal.saved)
    if (left <= 0) return 'Ціль досягнута!'
    if (cents(goal.contribution) <= 0) return 'Залишилося ' + money(left / 100)
    return 'Ще ' + money(left / 100) + ' · орієнтовно ' + Math.ceil(left / cents(goal.contribution)) + ' міс.'
}

export function GoalsPage() {
    const month = useMonth()
    const query = useFinance(month)
    if (!query.data) return <Status query={query} />
    const path = '/analytics/goals/new?month=' + month
    return <Screen title="Фінансові цілі" description="Оновлюй накопичену суму вручну. Це не змінює доходів і витрат.">
        {!query.data.goals.length && <Panel>Додай першу ціль та сплануй щомісячні внески.</Panel>}
        {query.data.goals.map(g => {
            const percent = Math.min(100, Math.floor(cents(g.saved) * 100 / cents(g.target)))
            return <Link to={path + '&id=' + g.id} key={g.id}>
                <Panel className="grid gap-2">
                    <h2 className="flex items-center justify-between gap-2 text-section-title">
                        <span className="break-all">{g.title}</span><Pencil size={16} className="shrink-0" />
                    </h2>
                    <p>{money(g.saved)} / {money(g.target)} · {percent}%</p>
                    <Meter label={g.title} value={percent} />
                    <p className="text-body text-muted-foreground">{goalTerm(g)}</p>
                </Panel>
            </Link>
        })}
        <ScreenLink to={path}>+ Нова ціль</ScreenLink>
    </Screen>
}

export function NewGoalPage() {
    const month = useMonth()
    const id = useSearchParams()[0].get('id')
    const query = useFinance(month)
    if (!query.data) return <Status query={query} />
    const goal = query.data.goals.find(g => g.id === id)
    if (id && !goal) return <ScreenLink to={toGoals(month)}>Ціль не знайдено · До цілей</ScreenLink>
    return <GoalForm key={id} goal={goal} month={month} />
}

function GoalForm({ goal, month }: { goal?: Goal; month: string }) {
    const change = useFinanceChange()
    const navigate = useNavigate()
    const [estimate, setEstimate] = useState(goal ? goalTerm(goal) : '')
    const back = () => navigate(toGoals(month), { replace: true })
    function values(form: HTMLFormElement) {
        const data = new FormData(form)
        return { target: Number(data.get('target')), saved: Number(data.get('saved')), contribution: Number(data.get('contribution')) }
    }
    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        const title = String(new FormData(form).get('title')).trim()
        const item = { title, id: goal?.id ?? '', ...values(form) }
        change.mutate({ kind: 'goals', item }, { onSuccess: back })
    }
    return <Screen title={goal ? 'Редагувати ціль' : 'Нова фінансова ціль'}>
        <form onSubmit={save} className="grid gap-4" onChange={event => {
            const amounts = values(event.currentTarget)
            setEstimate(amounts.target > 0 ? goalTerm(amounts) : '')
        }}>
            <label className="grid gap-2 text-body">Назва цілі
                <Input name="title" required pattern={'.*\\S.*'} maxLength={80} defaultValue={goal?.title} placeholder="Подорож" className="h-14 bg-card" />
            </label>
            <Amount label="Цільова сума" name="target" value={goal?.target} />
            <Amount label="Уже накопичено" name="saved" value={goal?.saved ?? 0} allowZero />
            <Amount label="Щомісячний внесок" name="contribution" value={goal?.contribution ?? 0} allowZero />
            {estimate && <Panel tone="soft">{estimate}</Panel>}
            <Actions label={goal ? 'Зберегти зміни' : 'Створити ціль'} edit={!!goal} pending={change.isPending} failed={change.isError}
                remove={() => goal && change.mutate({ kind: 'goals', item: goal, remove: true }, { onSuccess: back })} />
        </form>
    </Screen>
}
