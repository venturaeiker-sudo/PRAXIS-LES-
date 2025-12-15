import React from 'react';
import { ToastContainer } from 'react-toastify';
import { RouterProvider } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { AgentProvider } from '@/context/AgentContext';
import { router } from '@/src/routes';
import { OmnipresentAgent } from './components/OmnipresentAgent';

const App: React.FC = () => {
  return (
    <AppProvider>
      <AgentProvider>
        <RouterProvider router={router} />
        <OmnipresentAgent />
        <ToastContainer position="bottom-right" theme="colored" autoClose={3000} hideProgressBar aria-label="Notificaciones" />
      </AgentProvider>
    </AppProvider>
  );
};

export default App;
