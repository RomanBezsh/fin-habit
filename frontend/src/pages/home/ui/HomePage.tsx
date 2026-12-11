import { Link } from 'react-router'

import { Card } from '@/shared/ui/card'

import ContinueLearningSection from './ContinueLearningSection'
import { HomeGreeting } from './HomeGreeting'
import LearningProgressCard from './LearningProgressCard'

function PracticeCardContent({ label, title, description }: {
    label: string
    title: string
    description: string
}) {
    return (
        <>
            <p className="text-xs/[15px] font-semibold text-primary">{label}</p>
            <h3 className="mt-[7px] text-[21px]/[25px] font-semibold">{title}</h3>
            <p className="mt-0.5 text-[13px]/4 text-muted-foreground">{description}</p>
        </>
    )
}

export function HomePage() {
    return (
        <div className="pt-[3px]">
            <HomeGreeting />

            <div className="mt-[7px]">
                <LearningProgressCard />
            </div>

            <div className="mt-[22px]">
                <ContinueLearningSection />
            </div>

            <section aria-labelledby="practice-title" className="mt-6">
                <h2 id="practice-title" className="text-section-title leading-[22px]">Практика</h2>

                <div className="mt-2 grid grid-cols-2 gap-2.5">
                    <Link to="/simulator" className="group rounded-card-accent focus-visible:outline-2 focus-visible:outline-primary">
                        <Card size="accent" className="h-full min-h-25 gap-0 bg-soft px-4 pt-[15px] pb-5 text-foreground ring-0 group-hover:brightness-95">
                            <PracticeCardContent label="СИМУЛЯТОР" title="Рішення" description="Життєві кейси" />
                        </Card>
                    </Link>

                    <Link to="/analytics" className="group rounded-card-accent focus-visible:outline-2 focus-visible:outline-primary">
                        <Card size="accent" className="h-full min-h-25 gap-0 bg-gold px-4 pt-[15px] pb-5 text-foreground ring-0 group-hover:brightness-95 dark:bg-card">
                            <PracticeCardContent label="ІНСТРУМЕНТИ" title="Бюджет" description="Твої гроші" />
                        </Card>
                    </Link>
                </div>
            </section>
        </div>
    )
}
