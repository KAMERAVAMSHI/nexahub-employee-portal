import React from 'react';
import { PortalProvider, usePortal } from './context/PortalContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { TimesheetPage } from './pages/TimesheetPage';
import { ProfilePage } from './pages/ProfilePage';
import { LeavePage } from './pages/LeavePage';
import { DirectoryPage } from './pages/DirectoryPage';
import { PayrollPage } from './pages/PayrollPage';
import { HelpdeskPage } from './pages/HelpdeskPage';
import { PoliciesPage } from './pages/PoliciesPage';

const PortalRouter: React.FC = () => {
  const { activePage } = usePortal();

  switch (activePage) {
    case 'home':
      return <HomePage />;
    case 'timesheet':
      return <TimesheetPage />;
    case 'profile':
      return <ProfilePage />;
    case 'leave':
      return <LeavePage />;
    case 'directory':
      return <DirectoryPage />;
    case 'payroll':
      return <PayrollPage />;
    case 'helpdesk':
      return <HelpdeskPage />;
    case 'policies':
      return <PoliciesPage />;
    default:
      return <HomePage />;
  }
};

export const App: React.FC = () => {
  return (
    <PortalProvider>
      <Layout>
        <PortalRouter />
      </Layout>
    </PortalProvider>
  );
};

export default App;
