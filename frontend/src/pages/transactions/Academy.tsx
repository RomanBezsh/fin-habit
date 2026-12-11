import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { Button } from '@/shared/ui/button'
import { Choices, ListItem, Meter, Panel, Screen, ScreenLink } from '@/shared/ui/screen'

const modules = [
    ['Основи фінансів', 'Гроші та звички', 'Основи бюджету', 'Доходи й витрати', 'Фінансовий план'],
    ['Заощадження', 'Потреби та бажання', 'Правило 50 / 30 / 20', 'Фінансова подушка', 'План накопичень'],
    ['Банки та кредити', 'Банківські рахунки', 'Кредитна ставка', 'Вартість кредиту', 'Кредитна історія'],
    ['Інвестиції', 'Ризик і дохідність', 'Акції та облігації', 'Диверсифікація', 'Інвестиційний план'],
    ['Фінансова безпека', 'Захист даних', 'Ознаки шахрайства', 'Безпечні платежі', 'Підозрілі пропозиції'],
]
const completed = [4, 2, 0, 0, 0]
const reserveLesson = '/transactions/module/2/lesson/3'

function LearningProgress({ label, detail, value }: { label: string; detail: string; value: number }) {
    return <Panel tone="dark" className="mb-1.5">
        <p className="text-label text-lime">{label}</p>
        <p className="mt-1 mb-2 text-card-title">{detail}</p>
        <Meter value={value} label={label} dark />
    </Panel>
}

export function AcademyPage() {
    return <Screen title="Академія" description="5 модулів • навчайся у своєму темпі">
        <LearningProgress label="ТВІЙ ШЛЯХ" detail="8 / 20 уроків" value={40} />
        {modules.map(([title], index) => <ListItem key={title} index={`0${index + 1}`} title={title}
            detail={`${completed[index]} / 4 уроки${index === 0 ? ' • завершено' : index === 1 ? ' • у процесі' : ''}`}
            to={`/transactions/module/${index + 1}`} />)}
    </Screen>
}

export function ModulePage() {
    const { moduleId } = useParams()
    const index = Number(moduleId) - 1
    const module = modules[index]
    if (!module) return <Navigate to="/transactions" replace />
    const [title, ...lessons] = module
    const done = completed[index]
    const path = `/transactions/module/${moduleId}/lesson/`
    return <Screen title={title} description={`Модуль 0${moduleId} • 4 уроки`}
        footer={<ScreenLink to={path + Math.min(done + 1, 4)}>Почати урок</ScreenLink>}>
        <LearningProgress label="ТВІЙ ПРОГРЕС" detail={`${done} з 4 завершено`} value={done * 25} />
        {lessons.map((lesson, i) => <ListItem key={lesson} index={i < done ? '✓' : `0${i + 1}`} title={lesson}
            detail={i < done ? 'Пройдено • +50 XP' : `${i === 3 ? 6 : 5} хв • +50 XP`} to={path + (i + 1)} />)}
    </Screen>
}

const lessonNotes = [
    ['Відстежуй регулярні витрати, щоб помітити власні фінансові звички.', 'Запиши доходи й витрати та розподіли гроші за пріоритетами.', 'Порівняй отримані доходи з витратами за місяць.', 'Запиши фінансові цілі, потрібні суми й терміни.'],
    ['Відділи обов’язкові потреби від витрат, які можна відкласти.', 'Розподіли дохід між потребами, бажаннями та заощадженнями.', 'Це запас грошей, який допомагає пережити непередбачені витрати без боргів.', 'Визнач щомісячний внесок і відстежуй залишок до цілі.'],
    ['Перевір тарифи на перекази та обслуговування рахунку.', 'Річна ставка показує, скільки відсотків нараховують за рік.', 'Порівняй відсотки, комісії та загальну суму виплат.', 'Вчасні платежі допомагають підтримувати кредитну історію.'],
    ['Вища очікувана дохідність зазвичай супроводжується вищим ризиком.', 'Акція дає частку в компанії. Облігація є борговим зобов’язанням.', 'Розподіл грошей між активами зменшує залежність від одного з них.', 'Визнач строк, мету та прийнятний ризик.'],
    ['Використовуй унікальні паролі та двофакторну автентифікацію.', 'Терміновість і вимога назвати код можуть свідчити про шахрайство.', 'Перевір одержувача та суму перед підтвердженням платежу.', 'Перевір пропозицію через офіційні канали перед переказом.'],
]

const reserveQuestions = [
    { title: 'Для чого потрібна фінансова подушка?', options: ['Для щоденних покупок', 'Для непередбачених витрат', 'Для обов’язкового кредиту', 'Для спонтанних витрат'], correct: 1 },
    { title: 'Твої обов’язкові витрати — 10 000 ₴ на місяць. Який резерв на 3 місяці?', options: ['10 000 ₴', '20 000 ₴', '30 000 ₴', '50 000 ₴'], correct: 2 },
    { title: 'Де варто тримати фінансову подушку?', options: ['Разом із грошима на щоденні витрати', 'У важкодоступних активах', 'На кредитній картці', 'Окремо й у доступному місці'], correct: 3 },
]

export function LessonPage({ quiz = false }: { quiz?: boolean }) {
    const { moduleId, lessonId } = useParams()
    const [choice, select] = useState(-1)
    const [step, setStep] = useState(0)
    const [score, setScore] = useState(0)
    const navigate = useNavigate()
    const moduleIndex = Number(moduleId) - 1
    const lessonIndex = Number(lessonId) - 1
    const title = modules[moduleIndex]?.[lessonIndex + 1]
    const notes = lessonNotes[moduleIndex]
    if (!title || !notes?.[lessonIndex]) return <Navigate to="/transactions" replace />
    const path = `/transactions/module/${moduleId}/lesson/${lessonId}`
    const reserve = path === reserveLesson
    if (quiz) {
        const questions = reserve ? reserveQuestions : [{ title: `Яка порада відповідає темі «${title}»?`, options: notes, correct: lessonIndex }]
        const question = questions[step]
        function answer() {
            const correct = score + Number(choice === question.correct)
            if (step + 1 === questions.length) {
                navigate(path + '/complete', { state: { correct, total: questions.length } })
                return
            }
            setScore(correct)
            select(-1)
            setStep(step + 1)
        }
        return <Screen title="Закріпимо знання" description={`Питання ${step + 1} із ${questions.length}`}
            footer={<Button size="primary" disabled={choice < 0} onClick={answer}>Перевірити</Button>}>
            <Meter value={Math.round((step + 1) / questions.length * 100)} label="Прогрес тесту" />
            <h2 className="mt-4 mb-5 text-card-title">{question.title}</h2>
            <Choices options={question.options} value={choice} onChange={select} />
        </Screen>
    }
    return <Screen footer={<ScreenLink to={path + '/quiz'}>Далі</ScreenLink>}>
        <p className="text-label text-muted-foreground">УРОК {lessonId} / 4 • КРОК 1 / 3</p>
        <Meter value={33} label="Прогрес уроку" />
        <h1 className="mt-3 max-w-72 text-[34px]/[1.18] font-semibold">{title}</h1>
        <p className="text-muted-foreground">{notes[lessonIndex]}</p>
        {reserve && <>
            <Panel tone="dark" className="mt-8 p-5">
                <p className="text-label text-lime">ПРИКЛАД</p>
                <p className="mt-3 text-[34px]/[1.25] font-semibold">18 000 ₴ × 3<br /><span className="text-lime">= 54 000 ₴</span></p>
                <p className="mt-4 text-body">Резерв на 3 місяці витрат</p>
            </Panel>
            <h2 className="mt-3 text-section-title">Як почати?</h2>
            <p>Відкладай посильну суму після кожного доходу. Тримай резерв доступним і окремо від щоденних витрат.</p>
        </>}
    </Screen>
}

export function LessonCompletePage() {
    const { moduleId, lessonId } = useParams()
    const { state } = useLocation()
    const correct = Number(state?.correct ?? 0)
    const total = Number(state?.total ?? 1)
    const path = `/transactions/module/${moduleId}`
    const next = Number(lessonId) + 1
    const nextTitle = modules[Number(moduleId) - 1]?.[next]
    const nextPath = nextTitle ? `${path}/lesson/${next}` : '/transactions'
    return <Screen footer={<>
        <ScreenLink to={nextPath}>Далі навчатися</ScreenLink>
        <ScreenLink to="/" secondary>На головну</ScreenLink>
    </>}>
        <Panel tone="dark" className="mt-4 grid min-h-[250px] content-center gap-3 p-5">
            <p className="text-label text-lime">УРОК ЗАВЕРШЕНО</p>
            <p className="text-[78px]/[1.1] font-semibold text-lime">{correct === total ? '+50' : '+0'} <small className="text-[30px] text-white">XP</small></p>
            <h1 className="text-page-title">{correct ? 'Чудова робота!' : 'Спробуй ще раз'}</h1>
            <p className="text-body">Ще один крок до фінансової свободи.</p>
        </Panel>
        <div className="grid grid-cols-2 gap-2.5">
            <Panel className="min-h-[92px]"><p className="text-caption text-muted-foreground">Правильні відповіді</p><p className="text-card-title">{correct} / {total}</p></Panel>
            <Panel><p className="text-caption text-muted-foreground">Серія</p><p className="text-card-title">8 днів</p></Panel>
        </div>
        <h2 className="mt-3 text-section-title">Твоя наступна ціль</h2>
        <ListItem index={nextTitle ? `0${next}` : '↗'} title={nextTitle ?? 'Академія'} detail={nextTitle ? `Модуль ${moduleId} • ${next === 4 ? 6 : 5} хвилин` : 'Обрати наступний модуль'} to={nextPath} />
    </Screen>
}
