import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './pages/auth/AuthContext';
import AppLayout from './components/AppLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/dashboard';
import ClientList from './pages/clients/ClientList';
import ClientForm from './pages/clients/ClientForm';
import ClientDetails from './pages/clients/ClientDetails';
import ICPList from './pages/icps/ICPList';
import ICPGeneration from './pages/icps/ICPGeneration';
import ICPReview from './pages/icps/ICPReview';
import CampaignList from './pages/campaigns/CampaignList';
import CampaignCreation from './pages/campaigns/CampaignCreation';
import CampaignDetails from './pages/campaigns/CampaignDetails';
import CampaignEdit from './pages/campaigns/CampaignEdit';
import CampaignAnalytics from './pages/campaigns/CampaignAnalytics';
import EmailAccountSelection from './pages/campaigns/EmailAccountSelection';
import ScriptGeneration from './pages/campaigns/ScriptGeneration';
import CampaignConfirmation from './pages/campaigns/CampaignConfirmation';
import ProtectedRoute from './routes/ProtectedRoute';
import PublicRoute from './routes/PublicRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={
              <AppLayout>
                <Dashboard />
              </AppLayout>
            } />
            <Route path="/clients" element={
              <AppLayout>
                <ClientList />
              </AppLayout>
            } />
            <Route path="/clients/new" element={
              <AppLayout>
                <ClientForm />
              </AppLayout>
            } />
            <Route path="/clients/:id" element={
              <AppLayout>
                <ClientDetails />
              </AppLayout>
            } />
            <Route path="/clients/:id/edit" element={
              <AppLayout>
                <ClientForm />
              </AppLayout>
            } />
            <Route path="/clients/:clientId/icps" element={
              <AppLayout>
                <ICPList />
              </AppLayout>
            } />
            <Route path="/clients/:clientId/icps/generate" element={
              <AppLayout>
                <ICPGeneration />
              </AppLayout>
            } />
            <Route path="/clients/:clientId/icps/:icpId" element={
              <AppLayout>
                <ICPReview />
              </AppLayout>
            } />
            <Route path="/clients/:clientId/icps/:icpId/edit" element={
              <AppLayout>
                <ICPReview />
              </AppLayout>
            } />
            <Route path="/clients/:clientId/icps/review" element={
              <AppLayout>
                <ICPReview />
              </AppLayout>
            } />
            <Route path="/campaigns" element={
              <AppLayout>
                <CampaignList />
              </AppLayout>
            } />
            <Route path="/campaigns/new" element={
              <AppLayout>
                <CampaignCreation />
              </AppLayout>
            } />
            <Route path="/campaigns/new/accounts" element={
              <AppLayout>
                <EmailAccountSelection />
              </AppLayout>
            } />
            <Route path="/campaigns/new/script" element={
              <AppLayout>
                <ScriptGeneration />
              </AppLayout>
            } />
            <Route path="/campaigns/new/confirm" element={
              <AppLayout>
                <CampaignConfirmation />
              </AppLayout>
            } />
            <Route path="/campaigns/:id" element={
              <AppLayout>
                <CampaignDetails />
              </AppLayout>
            } />
            <Route path="/campaigns/:id/edit" element={
              <AppLayout>
                <CampaignEdit />
              </AppLayout>
            } />
            <Route path="/campaigns/:id/analytics" element={
              <AppLayout>
                <CampaignAnalytics />
              </AppLayout>
            } />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
