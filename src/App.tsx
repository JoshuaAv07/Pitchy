import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell.tsx'
import { ExploreScreen } from './screens/ExploreScreen.tsx'
import { HomeScreen } from './screens/HomeScreen.tsx'
import { PlayScreen } from './screens/PlayScreen.tsx'
import { PracticeScreen } from './screens/PracticeScreen.tsx'
import { ProgressScreen } from './screens/ProgressScreen.tsx'
import { ResultsScreen } from './screens/ResultsScreen.tsx'
import { SetupScreen } from './screens/SetupScreen.tsx'
import { TuningsScreen } from './screens/TuningsScreen.tsx'
import { AppStateProvider } from './state/AppState.tsx'

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/setup" element={<SetupScreen />} />
            <Route path="/explore" element={<ExploreScreen />} />
            <Route path="/practice" element={<PracticeScreen />} />
            <Route path="/play/:mode" element={<PlayScreen />} />
            <Route path="/results" element={<ResultsScreen />} />
            <Route path="/progress" element={<ProgressScreen />} />
            <Route path="/tunings" element={<TuningsScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppStateProvider>
  )
}
