import React from 'react';
import { TaxiProvider, useTaxi } from './context/TaxiContext';
import Navbar from './components/Navbar';
import CustomerPortal from './pages/CustomerPortal';
import DispatcherAdmin from './pages/DispatcherAdmin';
import DriverPortal from './pages/DriverPortal';
import HistoryPortal from './pages/HistoryPortal';
import SmsOtpModal from './components/SmsOtpModal';
import VoipCallModal from './components/VoipCallModal';
import PaymentModal from './components/PaymentModal';
import InvoiceModal from './components/InvoiceModal';

function MainApp() {
  const { activePortal, userProfile } = useTaxi();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {userProfile.isLoggedIn && <Navbar />}

      <main style={{ flex: 1, position: 'relative' }}>
        {!userProfile.isLoggedIn ? (
          <CustomerPortal />
        ) : (
          <>
            {activePortal === 'customer' && <CustomerPortal />}
            {activePortal === 'admin' && <DispatcherAdmin />}
            {activePortal === 'driver' && <DriverPortal />}
            {activePortal === 'history' && <HistoryPortal />}
          </>
        )}
      </main>

      {/* Global Modals */}
      {userProfile.isLoggedIn && (
        <>
          <SmsOtpModal />
          <VoipCallModal />
          <PaymentModal />
          <InvoiceModal />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <TaxiProvider>
      <MainApp />
    </TaxiProvider>
  );
}

