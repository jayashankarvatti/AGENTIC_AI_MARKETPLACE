import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';

// Pages
import LandingPage from './pages/LandingPage';
import SignInPage from './pages/SignInPage';
import AgentMarketplacePage from './pages/AgentMarketplace';
import AgentProfilePage from './pages/AgentProfile';
import TaskSubmitPage from './pages/TaskSubmit';
import DashboardPage from './pages/Dashboard';
import TxHistoryPage from './pages/TxHistory';
import AgentRegisterPage from './pages/AgentRegister';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/marketplace" element={<AgentMarketplacePage />} />
          <Route path="/agent/:agentId" element={<AgentProfilePage />} />
          <Route path="/task-submit" element={<TaskSubmitPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/transactions" element={<TxHistoryPage />} />
          <Route path="/agent-register" element={<AgentRegisterPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
