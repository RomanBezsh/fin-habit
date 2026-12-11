export default function LearningProgressCard() {
    const level = 3
    const currentXp = 450
    const targetXp = 700
    const streak = 7

    const progress = Math.min(Math.round((currentXp / targetXp) * 100), 100)

    return (
        <section className="flex min-h-41.5 w-full flex-col rounded-card-accent bg-dark-green px-4.5 py-4 text-white">
            <span className="text-xs/[15px] font-semibold text-lime">
                ТВІЙ ПРОГРЕС
            </span>

            <h2 className="mt-[9px] text-metric-value">
                Рівень {level}
            </h2>

            <span className="mt-1.5 text-[13px]/4">
                {currentXp} XP / {targetXp} XP
            </span>

            <div
                className="mt-[11px] h-progress w-full overflow-hidden rounded-progress bg-[#21694c]"
                role="progressbar"
                aria-label="Прогрес навчання"
                aria-valuemin={0}
                aria-valuemax={targetXp}
                aria-valuenow={currentXp}
            >
                <div
                    className="h-full rounded-progress bg-lime transition-[width] duration-500"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <p className="mt-[15px] text-[13px]/4 font-semibold">
                {streak} днів поспіль
            </p>
        </section>
    )
}
