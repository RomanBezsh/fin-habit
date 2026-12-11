import { BrowserRouter } from 'react-router'

import { AppRouter } from '@/app/router/AppRouter'

export default function App() {
    return (
        <BrowserRouter>
            <AppRouter />
        </BrowserRouter>
    )
}