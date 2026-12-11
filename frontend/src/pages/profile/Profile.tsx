import { useState } from 'react'
import { Link } from 'react-router'
import { ListItem, Meter, Panel, Screen, ScreenLink } from '@/shared/ui/screen'

const badges = ['Перший крок', '7 днів поспіль', 'Майстер бюджету', 'Перша ціль', 'Експерт безпеки', 'Фінансовий практик']

export function ProfilePage() {
    return <Screen title="Мій профіль" description="Твоя фінансова подорож">
        <Panel tone="dark" className="grid min-h-[142px] gap-2">
            <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-xl bg-lime text-card-title text-dark-green">f.</span>
                <div><h2 className="text-card-title">Фінансовий практик</h2><p className="text-caption">Рівень 3 • 450 XP</p></div>
            </div>
            <Meter value={64} label="Досвід до наступного рівня" dark />
            <p className="text-caption">До наступного рівня: 250 XP</p>
        </Panel>
        <div className="grid grid-cols-2 gap-2.5">
            <Panel className="min-h-[92px]"><p className="text-caption text-muted-foreground">Уроки</p><p className="text-card-title">8 / 20</p></Panel>
            <Panel className="min-h-[92px]"><p className="text-caption text-muted-foreground">Серія</p><p className="text-card-title">7 днів</p></Panel>
        </div>
        <h2 className="mt-2 text-section-title">Досягнення</h2>
        <ListItem index="01" title="Перший крок" detail="Твій перший завершений урок" to="/profile/achievements" />
        <ListItem index="07" title="Тиждень звички" detail="7 днів навчання поспіль" to="/profile/achievements" />
        <ListItem index="⚙️" title="Налаштування" detail="Сповіщення та приватність" to="/profile/settings" />
    </Screen>
}

export function AchievementsPage() {
    return <Screen title="Досягнення" description="2 із 6 відкрито">
        <div className="mt-1 grid grid-cols-2 gap-x-2.5 gap-y-3.5">
            {badges.map((badge, index) => <Panel key={badge} tone={index < 2 ? 'soft' : 'white'} className="min-h-[148px] rounded-card p-3.5">
                <span className={`inline-block rounded-xl px-2.5 py-1.5 text-label ${index < 2 ? 'bg-primary text-primary-foreground' : 'bg-border text-muted-foreground'}`}>{index < 2 ? 'Відкрито' : 'Закрито'}</span>
                <p className={`mt-2 text-[34px]/10 font-semibold ${index < 2 ? 'text-primary' : 'text-muted-foreground'}`}>0{index + 1}</p>
                <p className="mt-3 text-[15px]/5 font-semibold">{badge}</p>
            </Panel>)}
        </div>
    </Screen>
}

const settings = [
    ['Мова', 'Українська', 'Інтерфейс FinHabit доступний українською.'],
    ['Нагадування', 'Щодня о 19:00', 'Час нагадування в цьому браузері'],
    ['Валюта', 'UAH — гривня', 'Фінансовий облік ведеться в гривнях.'],
    ['Приватність', 'Керування даними', 'Операції та цілі зберігаються у сховищі цього браузера.'],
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
