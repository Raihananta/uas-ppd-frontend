import { Navigate, Route, Routes } from 'react-router'

import DashboardLayout from './layouts/DashboardLayout'
import DashboardPage from './pages/DashboardPage'
import PredictionPage from './pages/PredictionPage'
import EvaluationPage from './pages/EvaluationPage'
import HistoryPage from './pages/HistoryPage'

export default function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} />

        <Route
          path="prediction"
          element={<PredictionPage />}
        />

        <Route
          path="evaluation"
          element={<EvaluationPage />}
        />

        <Route
          path="history"
          element={<HistoryPage />}
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Route>
    </Routes>
  )
}