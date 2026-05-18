import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import { OverviewPage } from './pages/OverviewPage'
import { PaymentsPage } from './pages/PaymentsPage'
import { PaymentReturnPage } from './pages/PaymentReturnPage'
import { SignalsPage } from './pages/SignalsPage'
import { StudioPage } from './pages/StudioPage'
import { AppFrame } from './routes/AppFrame'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppFrame />}>
          <Route index element={<OverviewPage />} />
          <Route path={'payments'} element={<PaymentsPage />} />
          <Route path={'payments/return'} element={<PaymentReturnPage />} />
          <Route path={'signals'} element={<SignalsPage />} />
          <Route path={'studio'} element={<StudioPage />} />
          <Route path={'*'} element={<Navigate replace to={'/'} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
