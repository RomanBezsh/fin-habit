import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { BookOpen, CheckCircle2, ExternalLink, RotateCcw } from 'lucide-react'
import { overview, useCatalog, useLesson, useQuiz, type Lesson } from '@/shared/api/learning'
import { Button } from '@/shared/ui/button'
import { Choices, ListItem, Meter, Panel, Screen, ScreenLink } from '@/shared/ui/screen'

const number = (value: number) => String(value).padStart(2, '0')

export function Loading({ query }: { query: { isError: boolean; refetch: () => unknown } }) {
    if (!query.isError) return <p role="status" className="py-4 text-body">Завантажуємо навчання…</p>
    return <Panel><p role="alert">Не вдалося завантажити курс. Перевір з’єднання або відкрий застосунок знову.</p>
        <Button className="mt-3" onClick={() => query.refetch()}>Повторити</Button></Panel>
}

function Progress({ done, total, note }: { done: number; total: number; note: string }) {
    return <Panel tone="dark" className="mb-1.5">
        <p className="text-label text-lime">ТВІЙ ПРОГРЕС</p>
        <div className="my-2 flex flex-wrap items-center justify-between gap-1">
            <p className="text-card-title">{done} / {total} уроків</p><span className="text-body">{note}</span>
        </div>
        <Meter value={Math.round(done * 100 / total)} label="Завершені уроки" dark />
    </Panel>
}

export function AcademyPage() {
    const catalog = useCatalog()
    const course = catalog.data
    if (!course) return <Loading query={catalog} />
    const { total, maxXp } = overview(course)
    return <Screen title="Академія" description={course.modules.length + ' модулів · ' + maxXp + ' XP за весь курс'}>
        <Progress done={course.completed.length} total={total} note={course.xp + ' XP'} />
        {!course.signedIn && <p className="text-caption text-muted-foreground">Гостьовий режим · Прогрес зберігається лише в цьому браузері.</p>}
        {course.modules.map(m => {
            const done = m.lessons.filter(l => course.completed.includes(l.id)).length
            return <ListItem key={m.id} index={done === m.lessons.length ? '✓' : number(m.order)} title={m.title}
                detail={done + ' / ' + m.lessons.length + ' уроків · ' + m.lessons.reduce((sum, l) => sum + l.durationMinutes, 0) + ' хв'}
                to={'/transactions/module/' + m.order} />
        })}
        <p className="py-2 text-caption text-muted-foreground">{course.notice}</p>
    </Screen>
}

export function ModulePage() {
    const { moduleId } = useParams()
    const catalog = useCatalog()
    const course = catalog.data
    if (!course) return <Loading query={catalog} />
    const mod = course.modules.find(m => String(m.order) === moduleId)
    if (!mod) return <Navigate to="/transactions" replace />
    const path = '/transactions/module/' + moduleId + '/lesson/'
    const remaining = mod.lessons.filter(l => !course.completed.includes(l.id))
    const done = mod.lessons.length - remaining.length
    return <Screen title={mod.title} description={mod.outcome}
        footer={<ScreenLink to={path + (remaining[0]?.order ?? 1)}>{!remaining.length ? 'Повторити модуль' : done ? 'Продовжити' : 'Почати урок'}</ScreenLink>}>
        <Progress done={done} total={mod.lessons.length} note={'Модуль ' + number(mod.order)} />
        {mod.lessons.map(l => {
            const passed = course.completed.includes(l.id)
            return <ListItem key={l.id} index={passed ? '✓' : number(l.order)} title={l.title} to={path + l.order}
                detail={passed ? 'Пройдено · ' + l.xp + ' XP' : l.durationMinutes + ' хв · +' + l.xp + ' XP'} />
        })}
    </Screen>
}

function Example({ lesson }: { lesson: Lesson }) {
    return <Panel tone="soft">
        <h2 className="mb-2 flex items-center gap-2 font-semibold"><BookOpen size={18} /> Приклад</h2>
        <p>{lesson.examples[0].scenario}</p>
    </Panel>
}

function Quiz({ lesson }: { lesson: Lesson }) {
    const [answers, setAnswers] = useState<Record<string, string>>({})
    const submit = useQuiz(lesson)
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const count = Object.keys(answers).length
    const total = lesson.questions.length
    function check() {
        submit.mutate(answers, { onSuccess(result) {
            if (result.passed) navigate(pathname.replace(/quiz$/, 'complete'), {
                replace: true, state: { awarded: result.awardedXp, lessonId: lesson.id, feedback: result.feedback },
            })
            else document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' })
        } })
    }
    return <Screen title="Перевір себе" description={lesson.title}
        footer={<>
            {submit.isError && <p role="alert">Не вдалося зберегти результат. Перевір з’єднання та повтори спробу.</p>}
            <Button size="primary" disabled={count !== total || submit.isPending} onClick={check}>
                {submit.isPending ? 'Перевіряємо…' : submit.data ? 'Перевірити ще раз' : 'Перевірити відповіді'}
            </Button>
        </>}>
        <Meter value={Math.round(100 * count / total)} label="Дано відповідей" />
        {submit.data && <Panel tone="gold"><p role="status">Правильно {submit.data.feedback.filter(f => f.correct).length} з {total}. Виправ відповіді та спробуй ще раз.</p></Panel>}
        <Example lesson={lesson} />
        {lesson.questions.map((q, i) => {
            const feedback = submit.data?.feedback.find(f => f.id === q.id)
            return <fieldset key={q.id} disabled={submit.isPending} className="mt-3 min-w-0">
                <legend className="mb-3 text-section-title">{i + 1}. {q.prompt}</legend>
                <Choices options={q.options.map(o => o.text)} value={q.options.findIndex(o => o.id === answers[q.id])}
                    onChange={index => setAnswers({ ...answers, [q.id]: q.options[index].id })} />
                {feedback && submit.variables?.[q.id] === answers[q.id] &&
                    <Panel tone={feedback.correct ? 'soft' : 'gold'} className="mt-2 text-body">
                        <strong>{feedback.correct ? 'Правильно. ' : 'Спробуй ще раз. '}</strong>{feedback.explanation}
                    </Panel>}
            </fieldset>
        })}
    </Screen>
}

export function LessonPage({ quiz = false }: { quiz?: boolean }) {
    const { moduleId, lessonId } = useParams()
    const { catalog, lesson, item } = useLesson(moduleId, lessonId)
    if (!catalog.data) return <Loading query={catalog} />
    if (!item) return <Navigate to="/transactions" replace />
    const l = lesson.data
    if (!l) return <Loading query={lesson} />
    if (quiz) return <Quiz lesson={l} />
    return <Screen title={l.title} description={'Модуль ' + moduleId + ' · Урок ' + lessonId + ' · ' + l.durationMinutes + ' хв · ' + l.xp + ' XP'}
        footer={<ScreenLink to={'/transactions/module/' + moduleId + '/lesson/' + lessonId + '/quiz'}>Перейти до тесту</ScreenLink>}>
        <Panel tone="dark"><p className="mb-1 text-label text-lime">МЕТА УРОКУ</p>{l.objective}</Panel>
        <p className="py-2 leading-6">{l.theory}</p>
        <Example lesson={l} />
        <Panel>
            <h2 className="mb-2 text-section-title">Спробуй самостійно</h2>
            <p>{l.practice.task}</p>
            <details className="mt-3 border-t pt-3"><summary className="cursor-pointer font-semibold text-primary">Звірити розв’язок</summary>
                <p className="mt-2">{l.practice.solution}</p></details>
        </Panel>
        <h2 className="mt-2 text-section-title">Що запам’ятати</h2>
        <ul className="grid list-disc gap-1 pl-5">{l.takeaways.map(t => <li key={t}>{t}.</li>)}</ul>
        <details className="mt-1 text-body"><summary className="cursor-pointer font-semibold">Джерела ({l.sources.length})</summary>
            {l.sources.map(s => <a key={s.id} className="mt-3 flex items-center gap-2 text-primary underline" href={s.url} target="_blank" rel="noreferrer">
                <ExternalLink className="size-4 shrink-0" />{s.title}</a>)}
        </details>
    </Screen>
}

export function LessonCompletePage() {
    const { moduleId, lessonId } = useParams()
    const { catalog, lesson, item } = useLesson(moduleId, lessonId)
    const { state } = useLocation()
    const course = catalog.data
    if (!course) return <Loading query={catalog} />
    if (!item || !course.completed.includes(item.id)) return <Navigate to="/transactions" replace />
    const l = lesson.data
    if (!l) return <Loading query={lesson} />
    const { next } = overview(course)
    const award = state?.lessonId === l.id && state.awarded > 0
    return <Screen title="Урок пройдено!" description={l.title} footer={<>
        {next && <ScreenLink to={'/transactions/module/' + next.moduleOrder + '/lesson/' + next.order}>Наступний урок</ScreenLink>}
        <ScreenLink to="/transactions" secondary>До академії</ScreenLink>
    </>}>
        <Panel tone="dark">
            <div className="flex items-center gap-2 text-card-title text-lime">
                {award ? <CheckCircle2 /> : <RotateCcw />}{award ? '+' + l.xp + ' XP' : 'Урок уже зараховано'}
            </div>
            <p className="mt-2">Усі відповіді правильні · Усього {course.xp} XP</p>
            {!next && <p className="mt-2">Вітаємо! Ти завершив увесь курс.</p>}
        </Panel>
        {state?.lessonId === l.id && l.questions.map((q, i) => <details key={q.id} className="rounded-card bg-card p-4">
            <summary className="cursor-pointer font-semibold">{q.prompt}</summary>
            <p className="mt-2">{state.feedback?.[i]?.explanation}</p>
        </details>)}
        <Panel tone="soft"><h2 className="mb-2 text-section-title">Ще одна ситуація</h2>{l.examples[1]?.scenario}</Panel>
    </Screen>
}
