import { Link } from 'react-router'

import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'

export default function ContinueLearningSection() {
    return (
        <section aria-labelledby="continue-learning-title">
            <h2 id="continue-learning-title" className="text-section-title leading-[22px]">
                Продовжуй навчання
            </h2>

            <Card size="accent" className="mt-2.5 min-h-[126px] gap-0 px-4 pt-[15px] pb-5 text-foreground ring-0">
                <p className="text-xs/[15px] font-semibold text-primary">МОДУЛЬ 2 · УРОК 3</p>
                <h3 className="mt-[7px] text-[21px]/[25px] font-semibold">Фінансова подушка</h3>
                <p className="mt-7 whitespace-pre-wrap text-[13px]/4 text-muted-foreground">
                    {'5 хв  ·  +50 XP'}
                </p>
            </Card>

            <Button
                size="primary"
                className="mt-2.5 w-full"
                nativeButton={false}
                render={<Link to="/transactions/module/2/lesson/3" />}
            >
                Продовжити урок
            </Button>
        </section>
    )
}
