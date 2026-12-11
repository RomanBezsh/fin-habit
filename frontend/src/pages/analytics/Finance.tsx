import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { ListItem, Meter, Panel, Screen, ScreenLink } from '@/shared/ui/screen'

const format = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 })
const money = (value: number) => `${format.format(value)} ₴`
const categories = ['Житло', 'Продукти', 'Транспорт', 'Інше']
type Operation = { type: 'expense' | 'income'; amount: number; category: string; comment: string; date: string }
type Goal = { title: string; target: number; initial: number }
const initialOperations: Operation[] = [
    { type: 'income', amount: 30000, category: 'Зарплата', comment: '', date: '2026-12-01' },
    ...categories.map((category, index): Operation => ({
        type: 'expense', amount: [8000, 5000, 3000, 2000][index], category, comment: '', date: '2026-12-01',
    })),
]
const initialGoals: Goal[] = [
    { title: 'Фінансова подушка', target: 54000, initial: 15000 },
    { title: 'Новий ноутбук', target: 32000, initial: 8000 },
]

function readItems<T>(key: string, initial: T[]): T[] {
    try {
        const value = JSON.parse(localStorage.getItem(key) ?? 'null')
        return Array.isArray(value) ? value : initial
    } catch {
        return initial
    }
}

export function FinancePage({ empty = false }: { empty?: boolean }) {
    const entries = readItems('finhabit.operations', empty ? [] : initialOperations)
    if (!entries.length) return <Screen title="Мої фінанси" description="Тут буде твій фінансовий облік.">
        <Panel className="mt-5 mb-4 min-h-[290px] p-5">
            <div className="mx-auto my-3 grid size-[114px] place-items-center rounded-3xl bg-soft text-6xl font-semibold text-primary">₴</div>
            <h2 className="mt-5 text-card-title">Поки немає операцій</h2>
            <p className="mt-4 text-body text-muted-foreground">Додай перший дохід або витрату, щоб побачити статистику.</p>
        </Panel>
        <ScreenLink to="/analytics/operation?empty=1">+ Додати операцію</ScreenLink>
    </Screen>
    const income = entries.reduce((sum, entry) => sum + (entry.type === 'income' ? entry.amount : 0), 0)
    const expense = entries.reduce((sum, entry) => sum + (entry.type === 'expense' ? entry.amount : 0), 0)
    const [reserve] = readItems('finhabit.goals', initialGoals)
    return <Screen title="Мої фінанси" description="Грудень 2026 · UAH">
        <Panel tone="dark" className="grid min-h-[150px] content-center gap-2">
            <p className="text-label text-lime">ДОСТУПНИЙ ЗАЛИШОК</p>
            <p className="text-[34px]/10 font-semibold">{money(income - expense)}</p>
            <p className="text-body">Дохід {money(income)} · Витрати {money(expense)}</p>
        </Panel>
        <h2 className="mt-2 text-section-title">Витрати за категоріями</h2>
        <Panel className="grid min-h-[162px] content-center gap-3">
            {categories.map(category => {
                const sum = entries.reduce((total, entry) => total + (entry.type === 'expense' && entry.category === category ? entry.amount : 0), 0)
                return <div key={category} className="grid grid-cols-[1fr_1.2fr_minmax(4.25rem,auto)] items-center gap-3 text-caption">
                    <span>{category}</span>
                    <Meter value={expense ? Math.round(sum / expense * 100) : 0} label={category} />
                    <strong className="text-right">{money(sum)}</strong>
                </div>
            })}
        </Panel>
        <ScreenLink to="/analytics/operation">+ Додати операцію</ScreenLink>
        <h2 className="mt-2 text-section-title">Інструменти</h2>
        <div className="grid grid-cols-2 gap-2.5">
            <Link to="/analytics/goals"><Panel tone="soft">
                <p className="text-label text-primary">ЦІЛІ</p><h3 className="text-card-title">Резерв</h3><p className="text-caption text-muted-foreground">{Math.round(reserve.initial / reserve.target * 100)}% від цілі</p>
            </Panel></Link>
            <Link to="/analytics/calculators"><Panel tone="gold">
                <p className="text-label text-primary">РОЗРАХУНКИ</p><h3 className="text-card-title">Кредит</h3><p className="text-caption text-muted-foreground">Калькулятор</p>
            </Panel></Link>
        </div>
    </Screen>
}

function Field({ label, name, type = 'text', placeholder, min, max, defaultValue, suffix, large = false }: {
    label: string; name: string; type?: string; placeholder?: string; min?: number; max?: number
    defaultValue?: string; suffix?: string; large?: boolean
}) {
    return <label className="grid gap-2 text-caption text-muted-foreground">
        <span>{label}</span>
        <span className="flex items-center rounded-card bg-card pr-4 text-foreground">
            <Input name={name} type={type} placeholder={placeholder} min={min} max={max} defaultValue={defaultValue}
                step={type === 'number' ? (name === 'months' ? 1 : 'any') : undefined}
                required={name !== 'comment'} className={`border-0 bg-transparent px-4 font-semibold ${large ? 'h-20 text-[36px] md:text-[36px]' : 'h-14 text-base'}`} />
            {suffix && <span aria-hidden="true" className="shrink-0 text-body font-semibold">{suffix}</span>}
        </span>
    </label>
}

export function OperationPage() {
    const navigate = useNavigate()
    const [type, setType] = useState<Operation['type']>('expense')
    const [error, setError] = useState(false)
    const [date] = useState(() => new Date().toLocaleDateString('sv-SE'))
    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const entry = { type, amount: Number(data.get('amount')), category: String(data.get('category')), comment: String(data.get('comment')), date: String(data.get('date')) }
        const empty = new URLSearchParams(window.location.search).has('empty')
        try {
            localStorage.setItem('finhabit.operations', JSON.stringify([...readItems('finhabit.operations', empty ? [] : initialOperations), entry]))
            navigate('/analytics')
        } catch { setError(true) }
    }
    return <Screen title="Нова операція" description="Запиши дохід або витрату."
        footer={<Button size="primary" type="submit" form="operation">Зберегти операцію</Button>}>
        <form id="operation" onSubmit={save} className="grid gap-6">
            <div className="grid grid-cols-2 gap-2 rounded-card bg-soft p-1.5">
                <Button type="button" variant="ghost" className={type === 'expense' ? 'bg-card text-primary' : 'text-muted-foreground'} aria-pressed={type === 'expense'} onClick={() => setType('expense')}>Витрата</Button>
                <Button type="button" variant="ghost" className={type === 'income' ? 'bg-card text-primary' : 'text-muted-foreground'} aria-pressed={type === 'income'} onClick={() => setType('income')}>Дохід</Button>
            </div>
            <Field label="СУМА, UAH" name="amount" type="number" min={0.01} placeholder="350" suffix="₴" large />
            <label className="grid gap-2 text-caption text-muted-foreground">
                КАТЕГОРІЯ
                <select key={type} name="category" defaultValue={type === 'expense' ? 'Продукти' : 'Зарплата'}
                    className="min-h-[76px] rounded-card bg-card px-4 text-base font-semibold text-foreground">
                    {(type === 'expense' ? categories : ['Зарплата', 'Інше']).map(category => <option key={category}>{category}</option>)}
                </select>
            </label>
            <Field label="КОМЕНТАР" name="comment" placeholder="Покупки в магазині" />
            <Field label="ДАТА" name="date" type="date" defaultValue={date} />
            {error && <p role="alert" className="text-expense">Не вдалося зберегти операцію.</p>}
        </form>
    </Screen>
}

export function GoalsPage() {
    const goals = readItems('finhabit.goals', initialGoals)
    return <Screen title="Фінансові цілі" description="Накопичуй на те, що справді важливо.">
        {goals.map(({ title, target, initial }, index) => {
            const percent = Math.min(100, Math.round(initial / target * 100))
            return <Panel key={`${title}-${index}`} tone={index === 0 ? 'dark' : 'white'} className={`grid content-center gap-3 ${index === 0 ? 'min-h-[164px]' : 'min-h-[150px]'}`}>
                <h2 className={index === 0 ? 'text-label text-lime' : 'text-label text-primary'}>{title.toUpperCase()}</h2>
                <p className="text-card-title">{format.format(initial)} / {money(target)}</p>
                <Meter value={percent} label={title} dark={index === 0} />
                <p className="text-body">{percent}% · ще {money(Math.max(0, target - initial))}</p>
            </Panel>
        })}
        <ScreenLink to="/analytics/goals/new">+ Нова ціль</ScreenLink>
        <Panel tone="soft"><p className="text-body">Маленькі регулярні внески допомагають рухатися до мети.</p></Panel>
    </Screen>
}

export function NewGoalPage() {
    const navigate = useNavigate()
    const [months, setMonths] = useState(6)
    const [error, setError] = useState('')
    function updateEstimate(form: HTMLFormElement) {
        const data = new FormData(form)
        const contribution = Number(data.get('contribution'))
        setMonths(contribution > 0 ? Math.max(0, Math.ceil((Number(data.get('target')) - Number(data.get('initial'))) / contribution)) : 0)
    }
    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const goal = { title: String(data.get('title')).trim(), target: Number(data.get('target')), initial: Number(data.get('initial')) }
        if (!goal.title) {
            setError('Введи назву цілі.')
            return
        }
        try {
            localStorage.setItem('finhabit.goals', JSON.stringify([...readItems('finhabit.goals', initialGoals), goal]))
            navigate('/analytics/goals')
        } catch { setError('Не вдалося зберегти ціль.') }
    }
    return <Screen title="Нова фінансова ціль" description="Постав конкретну та досяжну мету."
        footer={<Button size="primary" form="goal" type="submit">Створити ціль</Button>}>
        <form id="goal" className="grid gap-5" onSubmit={save} onChange={event => updateEstimate(event.currentTarget)}>
            <Field label="Назва цілі" name="title" placeholder="Подорож" />
            <Field label="Цільова сума, ₴" name="target" type="number" min={1} defaultValue="20000" />
            <Field label="Стартова сума, ₴" name="initial" type="number" min={0} defaultValue="2000" />
            <Field label="Щомісячний внесок, ₴" name="contribution" type="number" min={1} defaultValue="3000" />
            <Panel tone="soft" className="mt-5"><p className="text-body">{months ? `Орієнтовний термін: ${months} міс.` : 'Ціль уже досягнута або внесок ще не вказано.'}</p></Panel>
            {error && <p role="alert" className="text-expense">{error}</p>}
        </form>
    </Screen>
}

const calculatorTypes = [
    { id: 'credit', symbol: '₴', title: 'Кредит', detail: 'Щомісячний платіж і переплата', description: 'Порівнюй повну вартість кредиту.' },
    { id: 'deposit', symbol: '%', title: 'Депозит', detail: 'Майбутній дохід за вкладом', description: 'Оціни дохід від заощаджень.' },
    { id: 'compound', symbol: '↗', title: 'Складний відсоток', detail: 'Як зростають накопичення', description: 'Подивись, як нараховані відсотки збільшують суму.' },
    { id: 'inflation', symbol: '≈', title: 'Інфляція', detail: 'Як змінюється купівельна спроможність', description: 'Оціни купівельну спроможність грошей у майбутньому.' },
]

export function CalculatorsPage() {
    return <Screen title="Калькулятори" description="Рахуй перед тим, як вирішувати.">
        {calculatorTypes.map(({ id, symbol, title, detail }) => <ListItem key={id} index={symbol} title={title} detail={detail} to={`/analytics/calculators/${id}`} />)}
        <Panel tone="soft" className="mt-6"><p className="text-body">Розрахунки орієнтовні та не є фінансовою рекомендацією.</p></Panel>
    </Screen>
}

export function CalculatorPage({ kind }: { kind: string }) {
    const calculator = calculatorTypes.find(item => item.id === kind) ?? calculatorTypes[0]
    const credit = kind === 'credit'
    const [values, setValues] = useState({ amount: 24000, rate: 18, months: 12 })
    const { amount, rate, months } = values
    const monthlyRate = rate / 1200
    const payment = monthlyRate ? amount * monthlyRate / (1 - (1 + monthlyRate) ** -months) : amount / months
    const growth = amount * (1 + monthlyRate) ** months
    const result = {
        credit: payment,
        deposit: growth - amount,
        compound: growth,
        inflation: amount / (1 + rate / 100) ** (months / 12),
    }[kind] ?? 0
    return <Screen title={credit ? 'Кредитний калькулятор' : calculator.title} description={calculator.description}
        footer={<Button size="primary" form="calculator" type="submit">Перерахувати</Button>}>
        <form id="calculator" className="grid gap-4" onSubmit={event => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            setValues({ amount: Number(data.get('amount')), rate: Number(data.get('rate') ?? 0), months: Number(data.get('months')) })
        }}>
            <Field name="amount" label={credit ? 'Сума кредиту' : 'Сума'} type="number" min={1} defaultValue="24000" suffix="₴" />
            <Field name="rate" label={kind === 'inflation' ? 'Річна інфляція' : 'Річна ставка'} type="number" min={0} max={1000} defaultValue="18" suffix="%" />
            <Field name="months" label="Термін" type="number" min={1} max={1200} defaultValue="12" suffix="міс." />
        </form>
        <Panel tone="dark" className="mt-4 grid min-h-48 content-center gap-2">
            <p className="text-label text-lime">{credit ? 'ОРІЄНТОВНИЙ ПЛАТІЖ' : 'ОРІЄНТОВНИЙ РЕЗУЛЬТАТ'}</p>
            <p className="text-metric-value" aria-live="polite">{money(result)}{credit && ' / міс.'}</p>
            {credit && <><p className="text-body">Загальна сума ≈ {money(payment * months)}</p><p className="text-body">Переплата ≈ {money(payment * months - amount)}</p><p className="text-caption">Без комісій та додаткових витрат</p></>}
        </Panel>
    </Screen>
}
