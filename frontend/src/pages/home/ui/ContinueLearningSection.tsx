import { overview, useCatalog } from '@/shared/api/learning'
import { Link } from 'react-router'

import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'

export default function ContinueLearningSection() {
    const { data } = useCatalog()
    if (!data) return null
    const { next } = overview(data)
    if (!next) return <Link to="/transactions" className="font-semibold text-primary">Курс завершено · Повторити уроки</Link>
    return (
        <section aria-labelledby="continue-learning-title">
            <h2 id="continue-learning-title" className="text-section-title leading-[22px]">
                {data.completed.length ? 'Продовжуй навчання' : 'Почни навчання'}
            </h2>

            <Card size="accent" className="mt-2.5 min-h-[126px] gap-0 px-4 pt-[15px] pb-5 text-foreground ring-0">
                <p className="text-xs/[15px] font-semibold text-primary">МОДУЛЬ {next.moduleOrder} · УРОК {next.order}</p>
                <h3 className="mt-[7px] text-[21px]/[25px] font-semibold">{next.title}</h3>
                <p className="mt-7 whitespace-pre-wrap text-[13px]/4 text-muted-foreground">
                    {next.durationMinutes} хв · +{next.xp} XP
                </p>
            </Card>

            <Button
                size="primary"
                className="mt-2.5 w-full"
                nativeButton={false}
                render={<Link to={'/transactions/module/' + next.moduleOrder + '/lesson/' + next.order} />}
            >
                Відкрити урок
            </Button>
        </section>
    )
}
