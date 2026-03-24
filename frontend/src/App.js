import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
    return (_jsx(QueryClientProvider, { client: queryClient, children: _jsx(Router, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(LandingPage, {}) }), _jsx(Route, { path: "/signin", element: _jsx(SignInPage, {}) }), _jsx(Route, { path: "/marketplace", element: _jsx(AgentMarketplacePage, {}) }), _jsx(Route, { path: "/agent/:agentId", element: _jsx(AgentProfilePage, {}) }), _jsx(Route, { path: "/task-submit", element: _jsx(TaskSubmitPage, {}) }), _jsx(Route, { path: "/dashboard", element: _jsx(DashboardPage, {}) }), _jsx(Route, { path: "/transactions", element: _jsx(TxHistoryPage, {}) }), _jsx(Route, { path: "/agent-register", element: _jsx(AgentRegisterPage, {}) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }) }) }));
}
export default App;
