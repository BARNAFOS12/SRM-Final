import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import DashboardLayout from './components/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Contribuyentes from './pages/Contribuyentes'
import Impuestos from './pages/Impuestos'
import Obligaciones from './pages/Obligaciones'
import Cargos from './pages/Cargos'
import Pagos from './pages/Pagos'
import Reportes from './pages/Reportes'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground uppercase-none">
        <DashboardLayout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/contribuyentes" element={<Contribuyentes />} />
            <Route path="/impuestos" element={<Impuestos />} />
            <Route path="/obligaciones" element={<Obligaciones />} />
            <Route path="/cargos" element={<Cargos />} />
            <Route path="/pagos" element={<Pagos />} />
            <Route path="/reportes" element={<Reportes />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </DashboardLayout>
      </div>
    </BrowserRouter>
  )
}

export default App
