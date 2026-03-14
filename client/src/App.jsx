import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './components/Landing';
import AppLayout from './components/AppLayout';
import Dashboard from './components/Dashboard';
import ScriptInstall from './components/ScriptInstall';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="script" element={<ScriptInstall />} />
          <Route path="script/:websiteId" element={<ScriptInstall />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
