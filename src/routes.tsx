import { Route, Routes } from 'react-router-dom'
import { Portfolio } from './App'
import { NotFound } from './components/NotFound'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Portfolio />} />
      <Route path="/:locale" element={<Portfolio />} />
      <Route path="/project/:projectSlug" element={<Portfolio />} />
      <Route path="/:locale/project/:projectSlug" element={<Portfolio />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
