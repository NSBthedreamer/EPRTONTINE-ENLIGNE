/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TontineProvider, useTontine } from './context/TontineContext';
import { useDeviceView } from './hooks/useDeviceView';
import { DeviceSwitcherBar } from './components/layout/DeviceSwitcherBar';
import { DesktopSidebar } from './components/layout/DesktopSidebar';
import { DesktopTopBar } from './components/layout/DesktopTopBar';
import { TabletNavBar } from './components/layout/TabletNavBar';
import { Header } from './components/common/Header';
import { BottomNav } from './components/common/BottomNav';
import { DashboardScreen } from './components/dashboard/DashboardScreen';
import { TontinesScreen } from './components/tontines/TontinesScreen';
import { BankScreen } from './components/bank/BankScreen';
import { ProfileScreen } from './components/profile/ProfileScreen';
import { AdminScreen } from './components/admin/AdminScreen';

// Modals
import { UssdPaymentModal } from './components/tontines/UssdPaymentModal';
import { AdminValidationModal } from './components/tontines/AdminValidationModal';
import { LoanRequestModal } from './components/bank/LoanRequestModal';
import { ExternalLoanModal } from './components/bank/ExternalLoanModal';
import { GuarantorReviewModal } from './components/bank/GuarantorReviewModal';
import { BilanReportModal } from './components/bank/BilanReportModal';
import { NotificationsDrawer } from './components/notifications/NotificationsDrawer';
import { AuthModal } from './components/auth/AuthModal';
import { Layers, ShieldCheck } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    currentRole,
    setCurrentRole,
    isUssdPaymentOpen,
    setIsUssdPaymentOpen,
    selectedTontineForPayment,
    isAdminValidationOpen,
    setIsAdminValidationOpen,
    isLoanRequestOpen,
    setIsLoanRequestOpen,
    isExternalLoanSimulatorOpen,
    setIsExternalLoanSimulatorOpen,
    isGuarantorReviewOpen,
    setIsGuarantorReviewOpen,
    selectedLoanForGuarantor,
    isBilanReportOpen,
    setIsBilanReportOpen,
    isNotificationsDrawerOpen,
    setIsNotificationsDrawerOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
  } = useTontine();

  const deviceView = useDeviceView();
  const { isAuto, isDesktop, isTablet, isMobile, device } = deviceView;

  // Active Screen Renderer
  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'tontines':
        return <TontinesScreen />;
      case 'banque':
        return <BankScreen />;
      case 'profil':
        return <ProfileScreen />;
      case 'admin':
        return <AdminScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Device Viewport Bar (Auto, Mobile, Tablet, Desktop) */}
      <DeviceSwitcherBar deviceView={deviceView} />

      {/* Role Banner Indicator if not default member */}
      {currentRole === 'admin' && (
        <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-bold text-center flex flex-wrap items-center justify-center gap-2 shadow-md shrink-0">
          <ShieldCheck className="w-4 h-4" />
          <span>Mode Trésorier / Administrateur actif : Vous avez le pouvoir de valider les cotisations et décaisser les prêts.</span>
          {activeTab !== 'admin' && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className="bg-slate-950 text-amber-300 px-2.5 py-0.5 rounded-lg text-[11px] font-bold hover:bg-slate-900 transition"
            >
              Ouvrir l'Espace Admin
            </button>
          )}
          <button
            type="button"
            onClick={() => setCurrentRole('membre')}
            className="underline ml-2 hover:opacity-80"
          >
            Revenir à l'Espace Membre
          </button>
        </div>
      )}

      {currentRole === 'externe' && (
        <div className="bg-blue-600 text-white px-4 py-1.5 text-xs font-bold text-center flex items-center justify-center gap-2 shadow-md shrink-0">
          <Layers className="w-4 h-4" />
          <span>Perspective Demandeur Externe (Lien Éphémère) : Visualisation sans authentification requise.</span>
          <button
            type="button"
            onClick={() => setIsExternalLoanSimulatorOpen(true)}
            className="bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded text-[11px] ml-1"
          >
            Ouvrir le formulaire
          </button>
          <button
            type="button"
            onClick={() => setCurrentRole('membre')}
            className="underline ml-2 hover:opacity-80"
          >
            Quitter
          </button>
        </div>
      )}

      {/* =========================================================================
          AUTO MODE: FULLY NATIVE CSS RESPONSIVE ARCHITECTURE
          Instantly and automatically switches viewports via CSS Media Queries
          (lg = desktop sidebar, md = tablet topbar, base = mobile bottomnav)
         ========================================================================= */}
      {isAuto ? (
        <div className="flex-1 flex w-full">
          {/* Desktop Left Sidebar: Automatically visible ONLY on desktop (>= 1024px) */}
          <div className="hidden lg:flex shrink-0">
            <DesktopSidebar />
          </div>

          {/* Canvas Area: Adapts across Mobile, Tablet and Desktop */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Desktop & Tablet Top Bar: Visible on screens >= 768px, hidden on mobile */}
            <div className="hidden md:block">
              <DesktopTopBar />
            </div>

            {/* Tablet Navigation Bar: Visible ONLY on tablet screens (768px - 1023px) */}
            <div className="hidden md:block lg:hidden">
              <TabletNavBar />
            </div>

            {/* Mobile Header: Visible ONLY on mobile (< 768px) */}
            <div className="md:hidden">
              <Header />
            </div>

            {/* Main Content: Fluidly adapts width from mobile (max-w-lg) to tablet (max-w-4xl) to desktop (max-w-7xl) */}
            <main className="flex-1 w-full mx-auto px-3 sm:px-6 py-4 md:py-6 pb-24 md:pb-8 max-w-lg md:max-w-4xl lg:max-w-7xl">
              {renderActiveScreen()}
            </main>

            {/* Mobile Bottom Navigation: Visible ONLY on mobile (< 768px), hidden on tablet & desktop */}
            <div className="md:hidden">
              <BottomNav />
            </div>
          </div>
        </div>
      ) : (
        /* =========================================================================
            MANUAL OVERRIDE PREVIEW MODES
           ========================================================================= */
        <div className="flex-1 flex flex-col w-full">
          {isDesktop && (
            <div className="flex-1 flex w-full">
              <DesktopSidebar />
              <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                <DesktopTopBar />
                <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 pb-12">
                  {renderActiveScreen()}
                </main>
              </div>
            </div>
          )}

          {isTablet && (
            <div className="flex-1 flex flex-col w-full max-w-4xl mx-auto shadow-2xl border-x border-slate-800 bg-slate-900/40">
              <DesktopTopBar />
              <TabletNavBar />
              <main className="flex-1 w-full px-6 py-6 pb-12">
                {renderActiveScreen()}
              </main>
            </div>
          )}

          {isMobile && (
            <div className="flex-1 flex flex-col w-full max-w-md mx-auto shadow-2xl border-x border-slate-800 bg-slate-950">
              <Header />
              <main className="flex-1 w-full px-3 pt-4 pb-24">
                {renderActiveScreen()}
              </main>
              <BottomNav />
            </div>
          )}
        </div>
      )}

      {/* MODALS (Shared across all responsive viewports) */}
      <UssdPaymentModal
        isOpen={isUssdPaymentOpen}
        onClose={() => setIsUssdPaymentOpen(false)}
        tontine={selectedTontineForPayment}
      />

      <AdminValidationModal
        isOpen={isAdminValidationOpen}
        onClose={() => setIsAdminValidationOpen(false)}
      />

      <LoanRequestModal
        isOpen={isLoanRequestOpen}
        onClose={() => setIsLoanRequestOpen(false)}
      />

      <ExternalLoanModal
        isOpen={isExternalLoanSimulatorOpen}
        onClose={() => setIsExternalLoanSimulatorOpen(false)}
      />

      <GuarantorReviewModal
        isOpen={isGuarantorReviewOpen}
        onClose={() => setIsGuarantorReviewOpen(false)}
        loan={selectedLoanForGuarantor}
      />

      <BilanReportModal
        isOpen={isBilanReportOpen}
        onClose={() => setIsBilanReportOpen(false)}
      />

      <NotificationsDrawer
        isOpen={isNotificationsDrawerOpen}
        onClose={() => setIsNotificationsDrawerOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <TontineProvider>
      <MainAppContent />
    </TontineProvider>
  );
}
