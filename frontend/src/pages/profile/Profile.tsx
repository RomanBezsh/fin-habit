import { useState } from 'react'
import { Link } from 'react-router'
import { ListItem, Panel, Screen, ScreenLink } from '@/shared/ui/screen'

import { useCatalog } from '@/shared/api/learning'
import LearningProgressCard from '@/pages/home/ui/LearningProgressCard'

export function ProfilePage() {
    return <Screen title="Мій профіль" description="Твоя фінансова подорож">
        <LearningProgressCard />
        <ListItem index="01" title="Досягнення" detail="Перший урок і завершені модулі" to="/profile/achievements" />
        <ListItem index="02" title="Академія" detail="Перейти до навчання" to="/transactions" />
        <ListItem index="⚙️" title="Налаштування" detail="Сповіщення та приватність" to="/profile/settings" />
    </Screen>
}

export function AchievementsPage() {
    const catalog = useCatalog()
    const course = catalog.data
    if (!course) return <LearningProgressCard />
    const badges = [
        { title: 'Перший крок', earned: course.completed.length > 0 },
        ...course.modules.map(m => ({ title: m.title, earned: m.lessons.every(l => course.completed.includes(l.id)) })),
    ]
    return <Screen title="Досягнення" description={badges.filter(b => b.earned).length + ' із ' + badges.length + ' відкрито'}>
        {badges.map((b, i) => <ListItem index={b.earned ? '✓' : String(i + 1)} key={b.title}
            title={b.title} detail={b.earned ? 'Відкрито' : i ? 'Пройди всі уроки модуля' : 'Пройди перший урок'} />)}
    </Screen>
}

const settings = [
    ['Мова', 'Українська', 'Інтерфейс FinHabit доступний українською.'],
    ['Нагадування', 'Щодня о 19:00', 'Час нагадування в цьому браузері'],
    ['Валюта', 'UAH — гривня', 'Фінансовий облік ведеться в гривнях.'],
    ['Приватність', 'Керування даними', 'У Telegram операції та цілі зберігаються у твоєму обліковому записі. У гостьовому режимі — лише в цьому браузері.'],
    ['Допомога', 'Зворотний зв’язок', 'Повернись на головну, щоб відкрити потрібний розділ FinHabit.'],
]

export function SettingsPage() {
    const [selected, select] = useState(-1)
    const [time, setTime] = useState(() => localStorage.getItem('finhabit.reminder') ?? '19:00')
    return <Screen title="Налаштування" description="Зроби FinHabit зручним для себе." footer={<ScreenLink to="/" secondary>На головну</ScreenLink>}>
        {settings.map(([title, detail, info], index) => <div key={title}>
            <ListItem index={`0${index + 1}`} title={title} detail={index === 1 ? `Щодня о ${time}` : detail}
                onClick={() => select(selected === index ? -1 : index)} selected={selected === index} />
            {selected === index && <Panel tone="soft" className="mt-2 text-body">
                {index === 1 ? <label className="flex flex-wrap items-center justify-between gap-2">
                    {info}<input type="time" className="rounded border bg-card p-1" value={time} onChange={event => {
                        const value = event.currentTarget.value
                        if (value) {
                            setTime(value)
                            localStorage.setItem('finhabit.reminder', value)
                        }
                    }} />
                </label> : index === 4 ? <Link className="font-semibold text-primary underline" to="/onboarding">Відкрити вступ до FinHabit</Link> : <p>{info}</p>}
            </Panel>}
        </div>)}
    </Screen>
}
