import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { Button } from '@/shared/ui/button'
import { Choices, Meter, Panel, Screen, ScreenLink } from '@/shared/ui/screen'

const scenarios = [
    { title: 'Новий смартфон', label: 'ПОЧАТКІВЕЦЬ · 3 ХВ', description: 'Кредит чи накопичення?',
        question: 'Телефон коштує 24 000 ₴. Резерву ще немає. Що зробиш?',
        options: ['Візьму кредит', 'Відкладатиму по 6 000 ₴', 'Спершу створю резерв'],
        results: ['Кредит дає телефон одразу, але збільшує щомісячні зобов’язання.', 'Відкладаючи 6 000 ₴ щомісяця, збереш 24 000 ₴ за 4 місяці.', 'Заощадження допомагають уникнути кредитів при непередбачених витратах.'] },
    { title: 'Перший місяць', label: 'БЮДЖЕТ · 5 ХВ', description: 'Розподіли дохід за пріоритетами',
        question: 'Після обов’язкових витрат залишилось 12 000 ₴. Як розподілиш гроші?',
        options: ['Витрачу все одразу', 'Визначу ліміти та внесок у резерв', 'Залишу розподіл на кінець місяця'],
        results: ['Без залишку складніше покрити непередбачені витрати.', 'Ліміти допомагають контролювати витрати й регулярно відкладати гроші.', 'Якщо визначити пріоритети зараз, простіше дотримуватися бюджету.'] },
    { title: 'Підозріла пропозиція', label: 'БЕЗПЕКА · 4 ХВ', description: 'Навчися розпізнавати шахрайство',
        question: 'Незнайомець обіцяє прибуток і просить код із SMS. Що зробиш?',
        options: ['Передам код', 'Заблокую контакт і повідомлю банк', 'Надішлю дані картки'],
        results: ['Код може дати сторонній людині доступ до платежів.', 'Зв’язок із банком через офіційний канал допомагає захистити рахунок.', 'Не передавай платіжні реквізити незнайомцям.'] },
    { title: 'Неочікувані витрати', label: 'ЗАОЩАДЖЕННЯ · 5 ХВ', description: 'Перевір свою фінансову стійкість',
        question: 'Терміновий ремонт коштує 5 000 ₴. У тебе є резерв. Звідки візьмеш гроші?',
        options: ['Використаю частину резерву', 'Візьму кредит', 'Відкладу ремонт'],
        results: ['Резерв покриває витрати без відсотків. Після ремонту поповни його.', 'Кредит збільшить вартість ремонту.', 'Зваж, чи відкладення ремонту призведе до додаткових витрат.'] },
]

export function SimulatorPage() {
    return <Screen title="Фінансовий симулятор" description="Приймай рішення без ризику для грошей.">
        {scenarios.map(({ title, label, description }, index) => <Link key={title} to={`/simulator/${index + 1}`}>
            <Panel tone={index === 0 ? 'dark' : index === 3 ? 'soft' : 'white'}
                className={`flex flex-col ${index === 0 ? 'min-h-[150px]' : 'min-h-[126px]'}`}>
                <p className={`text-label ${index === 0 ? 'text-lime' : 'text-primary'}`}>{label}</p>
                <h2 className="mt-1 text-card-title">{title}</h2>
                <p className={`mt-auto pt-3 text-body ${index ? 'text-muted-foreground' : ''}`}>{description}</p>
            </Panel>
        </Link>)}
    </Screen>
}

export function ScenarioPage({ result = false }: { result?: boolean }) {
    const id = Number(useParams().scenarioId)
    const scenario = scenarios[id - 1]
    const [choice, select] = useState(-1)
    const navigate = useNavigate()
    const { state } = useLocation()
    if (!scenario) return <Navigate to="/simulator" replace />
    if (result) {
        const answer = Number(state?.choice)
        if (!scenario.results[answer]) return <Navigate to={`/simulator/${id}`} replace />
        const reserve = id === 1 && answer === 2
        return <Screen title={reserve ? 'Рішення з резервом' : 'Наслідки рішення'}
            description={reserve ? 'Ти обрав фінансову стійкість.' : scenario.title}
            footer={<>
                {id < scenarios.length && <ScreenLink to={`/simulator/${id + 1}`}>Наступний сценарій</ScreenLink>}
                <ScreenLink to="/simulator" secondary>До всіх сценаріїв</ScreenLink>
            </>}>
            <Panel tone="dark" className="grid min-h-[180px] content-center gap-2">
                <p className="text-label text-lime">РЕЗУЛЬТАТ СЦЕНАРІЮ</p>
                <h2 className="text-metric-value">{reserve ? '54 000 ₴' : scenario.options[answer]}</h2>
                {reserve && <><p className="text-body">Ціль резерву на 3 місяці</p><div className="mt-3"><Meter value={28} label="Прогрес цілі резерву" dark /></div></>}
            </Panel>
            <h2 className="mt-3 text-section-title">{reserve ? 'Чому це працює' : 'Що зміниться'}</h2>
            <p>{scenario.results[answer]}{reserve && ' Телефон можна придбати пізніше.'}</p>
            {reserve && <Panel tone="soft" className="mt-8 text-body">Інший варіант — накопичити на телефон за 4 місяці, якщо відкладати по 6 000 ₴.</Panel>}
        </Screen>
    }
    return <Screen title={scenario.title} description={`Сценарій ${id} / ${id === 1 ? 3 : scenarios.length}`}
        footer={<Button size="primary" disabled={choice < 0} onClick={() => navigate('result', { relative: 'path', state: { choice } })}>Підтвердити рішення</Button>}>
        <Panel tone="dark" className="grid min-h-[134px] gap-2">
            <p className="text-label text-lime">ДОХІД НА МІСЯЦЬ</p>
            <p className="text-[36px]/10 font-semibold">30 000 ₴</p>
            <p className="mt-3 text-body">Обов’язкові витрати — 18 000 ₴</p>
        </Panel>
        <h2 className="mt-3 mb-6 text-card-title">{scenario.question}</h2>
        <Choices options={scenario.options} value={choice} onChange={select} />
    </Screen>
}
