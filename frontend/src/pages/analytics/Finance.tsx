import { useState } from 'react'
export { FinancePage, GoalsPage, NewGoalPage, OperationPage } from './Ledger'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { ListItem, Panel, Screen } from '@/shared/ui/screen'

const format = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 })
const money = (value: number) => `${format.format(value)} ₴`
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
