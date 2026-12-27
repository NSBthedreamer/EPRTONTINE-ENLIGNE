import React from 'react';
import {
  Coins,
  Home,
  Users,
  Landmark,
  User,
  ShieldCheck,
  Zap,
  PlusCircle,
  Share2,
  FileCheck2,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Award,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { AppTab } from '../../types';

export const DesktopSidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    currentRole,
    user,
    treasury,
    loans,
    paymentProofs,
    setIsUssdPaymentOpen,
    tontines,
    setSelectedTontineForPayment,
    setIsLoanRequestOpen,
    setIsExternalLoanSimulatorOpen,
    setIsBilanReportOpen,
  } = useTontine();

  const pendingGuarantorCount = loans.filter((l) => l.status === 'en_attente_garant').length;
  const pendingProofsCount = paymentProofs.filter((p) => p.status === 'en_attente').length;
  const pendingAdminLoansCount = loans.filter((l) => l.status === 'en_attente_admin').length;
  const totalAdminPending = pendingProofsCount + pendingAdminLoansCount;

  const isAdmin = currentRole === 'admin';

  interface NavItem {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeColor?: string;
  }

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Tableau de Bord',
      icon: Home,
    },
    {
      id: 'tontines',
      label: 'Mes Tontines',
      icon: Users,
      badge: pendingProofsCount > 0 ? pendingProofsCount : undefined,
      badgeColor: 'bg-emerald-500 text-slate-950',
    },
    {
      id: 'banque',
      label: 'Caisse & Prêts',
      icon: Landmark,
      badge: pendingGuarantorCount > 0 ? pendingGuarantorCount : undefined,
      badgeColor: 'bg-purple-500 text-white',
    },
    {
      id: 'profil',
      label: 'Profil & KYC',
      icon: User,
    },
  ];

  if (isAdmin) {
    navItems.push({
      id: 'admin',
      label: 'Espace Admin',
      icon: ShieldCheck,
      badge: totalAdminPending > 0 ? totalAdminPending : undefined,
      badgeColor: 'bg-amber-500 text-slate-950',
    });
  }

  const handleQuickPay = () => {
    setSelectedTontineForPayment(tontines[0]);
    setIsUssdPaymentOpen(true);
  };

  return (
    <aside className="w-64 xl:w-72 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 h-screen sticky top-0 z-30 select-none">
      <div className="p-5 space-y-6 overflow-y-auto">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-950/50">
            <Coins className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg text-white tracking-tight">TontinePro</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold px-1.5 py-0.5 rounded-full">
                Desktop
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Poste de Gestion Épargne & Prêts</p>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="space-y-1.5">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider px-3 block">
            Navigation Principale
          </span>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isItemAdmin = item.id === 'admin';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                  isActive
                    ? isItemAdmin
                      ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-950/40 font-bold'
                      : 'bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/40 font-bold'
                    : isItemAdmin
                    ? 'text-amber-400/90 hover:bg-slate-800 hover:text-amber-300'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.5]' : ''}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-sm ${
                      item.badgeColor || 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Actions Panel */}
        <div className="space-y-2 pt-2 border-t border-slate-800/80">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider px-3 block">
            Actions Rapides
          </span>

          <button
            type="button"
            onClick={handleQuickPay}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/10 hover:from-emerald-500/30 hover:to-teal-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition shadow-sm"
          >
            <div className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>Payer Cotisation (USSD)</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-emerald-500" />
          </button>

          <button
            type="button"
            onClick={() => setIsLoanRequestOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-slate-300 text-xs font-medium transition"
          >
            <div className="flex items-center gap-2">
              <PlusCircle className="w-3.5 h-3.5 text-slate-400" />
              <span>Demande de Prêt</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={() => setIsExternalLoanSimulatorOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-slate-300 text-xs font-medium transition"
          >
            <div className="flex items-center gap-2">
              <Share2 className="w-3.5 h-3.5 text-blue-400" />
              <span>Générer Lien Externe</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={() => setIsBilanReportOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-slate-300 text-xs font-medium transition"
          >
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Exporter Bilan PDF</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          </button>
        </div>
      </div>

      {/* Footer Profile & Financial Quote-Part */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/70">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-10 h-10 rounded-xl object-cover border border-emerald-500/50"
            />
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-slate-900 flex items-center justify-center">
              <CheckCircle2 className="w-2 h-2 text-slate-950 stroke-[3]" />
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white truncate block">{user.name}</span>
              <span className="text-[10px] text-emerald-400 font-bold font-mono">
                {user.reputationScore}%
              </span>
            </div>
            <p className="text-[10px] text-slate-400 truncate">
              Quote-part : <strong className="text-emerald-300 font-mono">{treasury.userTreasurySharePercent}%</strong> ({treasury.userDividendsEstimated.toLocaleString()} F)
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
