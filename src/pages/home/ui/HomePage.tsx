import {HomeGreeting} from "@/pages/home/ui/HomeGreeting.tsx";
import LearningProgressCard from "@/pages/home/ui/LearningProgressCard.tsx";

export function HomePage() {
    return (
        <div className="flex flex-col gap-6">
            <HomeGreeting />
            <LearningProgressCard />
        </div>
    )
}
