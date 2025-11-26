import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { GlobalConfigs } from '@/pages/GlobalConfigs';
import { Clients } from '@/pages/Clients';
import { Channels } from '@/pages/Channels';
import { Agents } from '@/pages/Agents';
import { Participants } from '@/pages/Participants';
import { Conversations } from '@/pages/Conversations';
import { Tools } from '@/pages/Tools';
import { Events } from '@/pages/Events';
import { CreditTransactions } from '@/pages/CreditTransactions';
import { Payments } from '@/pages/Payments';
import { Requests } from '@/pages/Requests';
import { RedisManagement } from '@/pages/RedisManagement';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="config" element={<GlobalConfigs />} />
          <Route path="clients" element={<Clients />} />
          <Route path="channels" element={<Channels />} />
          <Route path="agents" element={<Agents />} />
          <Route path="participants" element={<Participants />} />
          <Route path="conversations" element={<Conversations />} />
          <Route path="tools" element={<Tools />} />
          <Route path="events" element={<Events />} />
          <Route path="credit-transactions" element={<CreditTransactions />} />
          <Route path="payments" element={<Payments />} />
          <Route path="requests" element={<Requests />} />
          <Route path="redis" element={<RedisManagement />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </BrowserRouter>
  );
}

export default App;
