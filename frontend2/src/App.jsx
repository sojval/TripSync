import { Provider } from 'react-redux'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { store } from './store'
import ProtectedRoute from './routes/ProtectedRoute'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import TripDetailPage from './pages/TripDetailPage'
import InvitationAcceptPage from './pages/InvitationAcceptPage'
import AITripPlannerPage from './pages/AITripPlannerPage'

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={(
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            )}
          />
          <Route
            path="/ai-trip-planner"
            element={(
              <ProtectedRoute>
                <AITripPlannerPage />
              </ProtectedRoute>
            )}
          />
          <Route
            path="/trips/:tripId"
            element={(
              <ProtectedRoute>
                <TripDetailPage />
              </ProtectedRoute>
            )}
          />
          <Route path="/invitations/accept" element={<InvitationAcceptPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  )
}
