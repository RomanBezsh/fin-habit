import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getTelegramUser } from './telegram-auth'

type Summary = { id: string; order: number; title: string; durationMinutes: number; xp: number }
type Module = { id: string; order: number; title: string; outcome: string; lessons: Summary[] }
type Catalog = {
    id: string; version: number; modules: Module[]; completed: string[]
    signedIn: boolean; xp: number; notice: string
}
export type Lesson = {
    id: string; title: string; version: number; objective: string; theory: string; xp: number; durationMinutes: number
    practice: { task: string; solution: string }
    examples: { scenario: string; kind: string }[]
    takeaways: string[]
    sources: { id: string; title: string; url: string }[]
    questions: { id: string; prompt: string; options: { id: string; text: string }[] }[]
}
type Result = {
    passed: boolean; awardedXp: number
    feedback: { id: string; correct: boolean; explanation: string }[]
}

const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '') + '/api/learning'
const catalogKey = ['learning']
const guestKey = (id: string) => 'finhabit.guest.' + id

async function request<T>(path: string, body?: object): Promise<T> {
    const user = await getTelegramUser()
    const headers = new Headers()
    if (user) headers.set('Authorization', 'Bearer ' + user.accessToken)
    if (body) headers.set('Content-Type', 'application/json')
    const response = await fetch(base + path, {
        headers, method: body ? 'POST' : 'GET', body: body ? JSON.stringify(body) : undefined,
    })
    if (!response.ok) throw new Error('Learning API ' + response.status)
    return response.json()
}

async function loadCatalog() {
    const course = await request<Catalog>('')
    if (!course.signedIn) {
        let stored: unknown
        try { stored = JSON.parse(localStorage.getItem(guestKey(course.id)) ?? '[]') } catch { stored = [] }
        const ids = new Set(Array.isArray(stored) ? stored : [])
        const done = course.modules.flatMap(m => m.lessons).filter(l => ids.has(l.id))
        course.completed = done.map(l => l.id)
        course.xp = done.reduce((sum, l) => sum + l.xp, 0)
    }
    return course
}

export function useCatalog() {
    return useQuery({ queryKey: catalogKey, queryFn: loadCatalog, staleTime: 30_000, retry: 1 })
}

export function overview(course: Catalog) {
    const lessons = course.modules.flatMap(m => m.lessons.map(l => ({ ...l, moduleOrder: m.order })))
    const remaining = lessons.filter(l => !course.completed.includes(l.id))
    return {
        total: lessons.length,
        maxXp: lessons.reduce((sum, l) => sum + l.xp, 0),
        next: remaining[0],
        percent: Math.round((lessons.length - remaining.length) / lessons.length * 100),
        finished: course.modules.filter(m => m.lessons.every(l => course.completed.includes(l.id))).length,
    }
}

export function useLesson(moduleId?: string, lessonId?: string) {
    const catalog = useCatalog()
    const mod = catalog.data?.modules.find(m => String(m.order) === moduleId)
    const item = mod?.lessons.find(l => String(l.order) === lessonId)
    const lesson = useQuery({
        queryKey: ['lesson', item?.id, catalog.data?.version],
        enabled: !!item, retry: 1, staleTime: 60_000,
        queryFn: () => request<Lesson>('/lessons/' + item!.id),
    })
    return { catalog, lesson, item, mod }
}

export function useQuiz(lesson: Lesson) {
    const client = useQueryClient()
    return useMutation({
        mutationFn: async (answers: Record<string, string>) => {
            const course = client.getQueryData<Catalog>(catalogKey)!
            const result = await request<Result>('/lessons/' + lesson.id + '/quiz', { version: lesson.version, answers })
            if (!result.passed) return result
            if (course.signedIn) {
                await client.invalidateQueries({ queryKey: catalogKey })
            } else if (!course.completed.includes(lesson.id)) {
                const completed = [...course.completed, lesson.id]
                localStorage.setItem(guestKey(course.id), JSON.stringify(completed))
                client.setQueryData(catalogKey, { ...course, completed, xp: course.xp + lesson.xp })
                result.awardedXp = lesson.xp
            }
            return result
        },
    })
}
