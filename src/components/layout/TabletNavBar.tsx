import React from 'react';
import { Home, Users, Landmark, User, ShieldCheck } from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { AppTab } from '../../types';

export const TabletNavBar: React.FC = () => {
  const { activeTab, setActiveTab, currentRole, paymentProofs, loans } = useTontine();

  const pendingGuarantorCount = loans.filter((l) => l.status === 'en_attente_garant').length;
  const pendingProofsCount = paymentProofs.filter((p) => p.status === 'en_attente').length;
  const pendingAdminLoansCount = loans.filter((l) => l.status === 'en_attente_admin').length;
  const totalAdminPending = pendingProofsCount + pendingAdminLoansCount;

  const isAdmin = currentRole === 'admin';

  interface TabItem {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeColor?: string;
  }

  const tabs: TabItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    {
      id: 'tontines',
      label: 'Tontines',
      icon: Users,
      badge: pendingProofsCount > 0 ? pendingProofsCount : undefined,
      badgeColor: 'bg-emerald-500 text-slate-950',
    },
    {
      id: 'banque',
      label: 'Banque & Prêts',
      icon: Landmark,
      badge: pendingGuarantorCount > 0 ? pendingGuarantorCount : undefined,
      badgeColor: 'bg-purple-500 text-white',
    },
    { id: 'profil', label: 'Profil & KYC', icon: User },
  ];

  if (isAdmin) {
    tabs.push({
      id: 'admin',
      label: 'Admin',
      icon: ShieldCheck,
      badge: totalAdminPending > 0 ? totalAdminPending : undefined,
      badgeColor: 'bg-amber-500 text-slate-950',
    });
  }

  return (
    <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-center gap-1.5 overflow-x-auto">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const isItemAdmin = tab.id === 'admin';

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              isActive
                ? isItemAdmin
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'bg-emerald-600 text-slate-950 shadow-md'
                : isItemAdmin
                ? 'text-amber-400 hover:bg-slate-800'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{tab.label}</span>
            {tab.badge && (
              <span
                className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                  tab.badgeColor || 'bg-slate-800 text-white'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
