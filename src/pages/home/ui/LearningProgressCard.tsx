export default function LearningProgressCard() {
    const level = 3
    const currentXp = 450
    const targetXp = 700
    const streak = 7

    const progress = Math.min((currentXp / targetXp) * 100, 100)

    return (
        <section className="w-full min-h-41.5 p-4.5 bg-dark-green rounded-card-accent">
            <div className="flex flex-col gap-1">
                <span className="text-xs text-lime font-semibold">
                    ТВІЙ ПРОГРЕС
                </span>

                <h2 className="text-white text-[30px] font-semibold">
                    Рівень {level}
                </h2>

                <span className="text-xs text-white">
                    {currentXp} XP / {targetXp} XP
                </span>
            </div>

            <div
                className="mt-3 h-2 w-full overflow-hidden rounded-full bg-green"
                role="progressbar"
                aria-label="Прогрес навчання"
                aria-valuemin={0}
                aria-valuemax={targetXp}
                aria-valuenow={currentXp}
            >
                <div
                    className="h-full rounded-full bg-lime transition-all duration-500"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <p className="mt-3 text-xs text-white font-semibold">
                {streak} днів поспіль
            </p>
        </section>
    )
}