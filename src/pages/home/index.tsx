import { Button } from '@/shared/ui/button'

export function HomePage() {
    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-2xl font-bold">
                Головна
            </h1>

            <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground">
                <p className="text-sm text-muted-foreground">
                    Загальний баланс
                </p>

                <p className="text-4xl font-bold tabular-nums">
                    24 580 ₴
                </p>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Доходи
                        </p>

                        <p className="text-lg font-semibold text-income">
                            +32 000 ₴
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Витрати
                        </p>

                        <p className="text-lg font-semibold text-expense">
                            −7 420 ₴
                        </p>
                    </div>
                </div>
            </div>

            <Button className="w-full">
                Додати транзакцію
            </Button>
        </div>
    )
}