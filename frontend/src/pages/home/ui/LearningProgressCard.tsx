import { overview, useCatalog } from '@/shared/api/learning'
import { Meter, Panel } from '@/shared/ui/screen'

export default function LearningProgressCard() {
    const catalog = useCatalog()
    const course = catalog.data
    if (!course) return <Panel tone="dark">{catalog.isError
        ? <button onClick={() => catalog.refetch()}>Не вдалося завантажити прогрес. Повторити</button>
        : 'Завантажуємо прогрес…'}</Panel>
    const { total, percent, maxXp, finished } = overview(course)
    return <Panel tone="dark" className="grid gap-2">
        <p className="text-label text-lime">ТВІЙ ПРОГРЕС</p>
        <h2 className="text-metric-value">{course.xp} XP <span className="text-body">з {maxXp} XP</span></h2>
        <Meter value={percent} label="Прогрес навчання" dark />
        <p className="mt-1 text-body">Уроки {course.completed.length} / {total} · Модулі {finished} / {course.modules.length}</p>
    </Panel>
}
