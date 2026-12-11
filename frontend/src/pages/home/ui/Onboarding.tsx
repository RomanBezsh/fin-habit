import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '@/shared/ui/button'
import { Choices, ListItem, Meter, Panel, Screen, ScreenLink } from '@/shared/ui/screen'

export function WelcomePage() {
    return <Screen footer={<>
        <ScreenLink to="/onboarding/goal">Почати навчання</ScreenLink>
        <p className="text-center text-caption text-muted-foreground">Безкоштовно • 5 хвилин на день</p>
    </>}>
        <div className="mt-2 grid size-[62px] place-items-center rounded-xl bg-lime text-[34px] font-semibold text-dark-green">f.</div>
        <h1 className="mt-4 text-welcome-title">Гроші — це<br />навичка.</h1>
        <p className="mt-3 text-muted-foreground">Вчись керувати фінансами без складних термінів. Один маленький крок щодня.</p>
        <Panel tone="dark" className="mt-10 p-5">
            <p className="text-label text-lime">ТВІЙ ФІНАНСОВИЙ РІСТ</p>
            <p className="mt-3 text-[25px] font-semibold">Знання → звички</p>
            <div className="mt-5 flex h-24 items-end justify-between gap-2.5" aria-hidden="true">
                {[14, 27, 41, 54, 68, 81, 95].map(height => <div key={height} className="w-7 rounded-[5px] bg-lime" style={{ height }} />)}
            </div>
            <div className="mt-3 flex justify-between text-caption"><span>01</span><span>07</span></div>
        </Panel>
    </Screen>
}

const goals = [
    ['Керувати бюджетом', 'Знати, куди йдуть гроші'],
    ['Створити заощадження', 'Мати фінансову подушку'],
    ['Розібратися в кредитах', 'Уникати зайвих переплат'],
    ['Почати інвестувати', 'Зрозуміти ризики та основи'],
]

export function OnboardingGoalPage() {
    const [goal, setGoal] = useState(-1)
    const navigate = useNavigate()
    return <Screen title="Чого хочеш досягти?" description="Обери те, що важливо саме тобі."
        footer={<Button size="primary" disabled={goal < 0} onClick={() => navigate('/onboarding/test', { state: { goal } })}>Далі</Button>}>
        <Meter value={33} label="Прогрес онбордингу" />
        {goals.map(([title, detail], index) => <ListItem key={title} index={`0${index + 1}`} title={title} detail={detail}
            selected={goal === index} onClick={() => setGoal(index)} />)}
    </Screen>
}

const questions = [
    { title: 'Що таке фінансова подушка?', options: ['Резерв на непередбачені витрати', 'Кредитний ліміт у банку', 'Гроші на розваги', 'Інвестиції в акції'], correct: 0 },
    { title: 'Для чого планувати бюджет?', options: ['Щоб витратити весь дохід', 'Щоб розподілити гроші за пріоритетами', 'Щоб не записувати витрати', 'Щоб збільшити кредитний ліміт'], correct: 1 },
    { title: 'Що варто порівняти перед оформленням кредиту?', options: ['Лише назву банку', 'Лише строк', 'Загальну суму виплат і комісії', 'Колір картки'], correct: 2 },
    { title: 'Коли варто поповнювати заощадження?', options: ['Після кожного доходу за планом', 'Лише один раз на рік', 'Тільки після підвищення зарплати', 'Тільки після кредиту'], correct: 0 },
    { title: 'Що робити, якщо хтось просить код банку з SMS?', options: ['Назвати код', 'Переслати повідомлення', 'Надіслати знімок екрана', 'Припинити розмову й звернутися до банку'], correct: 3 },
]

export function OnboardingTestPage() {
    const [step, advance] = useState(0)
    const [choice, select] = useState(-1)
    const [correct, setCorrect] = useState(0)
    const { state } = useLocation()
    const navigate = useNavigate()
    const question = questions[step]
    function submit() {
        const score = correct + Number(choice === question.correct)
        if (step === questions.length - 1) {
            navigate('/onboarding/result', { state: { score, goal: state?.goal } })
            return
        }
        setCorrect(score)
        select(-1)
        advance(step + 1)
    }
    return <Screen title="Перевір себе" description={`Питання ${step + 1} із ${questions.length}`}
        footer={<Button size="primary" onClick={submit} disabled={choice < 0}>Відповісти</Button>}>
        <Meter value={(step + 1) * 20} label="Прогрес стартового тесту" />
        <h2 className="mt-6 mb-10 text-card-title">{question.title}</h2>
        <Choices options={question.options} value={choice} onChange={select} />
    </Screen>
}

export function OnboardingResultPage() {
    const { state } = useLocation()
    const score = Number(state?.score ?? 0) * 20
    return <Screen title="Твій стартовий рівень" description="Рухаймось далі!"
        footer={<ScreenLink to="/">Відкрити головну</ScreenLink>}>
        <Panel tone="dark" className="grid min-h-40 content-center gap-2">
            <p className="text-label text-lime">РЕЗУЛЬТАТ ТЕСТУ</p>
            <p className="text-5xl font-semibold">{score}%</p>
            <p>{score >= 80 ? 'Фінансовий практик' : 'Початківець'}</p>
        </Panel>
        <h2 className="mt-3 text-section-title">Твій план</h2>
        <ListItem index="01" title={goals[Number(state?.goal)]?.[0] ?? 'Бюджет та звички'} to="/transactions" />
        <ListItem index="02" title="Фінансова подушка" to="/transactions/module/2/lesson/3" />
    </Screen>
}

export function ConnectionErrorPage() {
    const { state } = useLocation()
    const retry = typeof state?.retry === 'string' && /^\/(?!\/)/.test(state.retry) ? state.retry : '/'
    return <Screen title="Щось пішло не так" description="Не вдалося завантажити дані."
        footer={<><ScreenLink to={retry}>Повторити</ScreenLink><ScreenLink to="/" secondary>На головну</ScreenLink></>}>
        <Panel tone="soft" className="grid min-h-48 content-center gap-3 p-5">
            <p className="text-label text-primary">Немає з’єднання</p>
            <h2 className="text-card-title">Спробуй ще раз</h2>
            <p className="text-body">Перевір підключення до інтернету. Твій збережений прогрес не втрачено.</p>
        </Panel>
    </Screen>
}
