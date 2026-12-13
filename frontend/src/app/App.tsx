import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router'

import { AppRouter } from '@/app/router/AppRouter'

const client = new QueryClient()

export default function App() {
    return (
        <QueryClientProvider client={client}>
            <BrowserRouter>
                <AppRouter />
            </BrowserRouter>
        </QueryClientProvider>
    )
}