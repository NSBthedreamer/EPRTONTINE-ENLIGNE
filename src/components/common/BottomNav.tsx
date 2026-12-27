import React from 'react';
import { Home, Users, Landmark, User, ShieldCheck } from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { AppTab } from '../../types';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, loans, paymentProofs, currentRole } = useTontine();

  const pendingGuarantorCount = loans.filter((l) => l.status === 'en_attente_garant').length;
  const pendingProofsCount = paymentProofs.filter((p) => p.status === 'en_attente').length;
  const pendingAdminLoansCount = loans.filter((l) => l.status === 'en_attente_admin').length;
  const totalAdminPending = pendingProofsCount + pendingAdminLoansCount;

  const isAdminActive = currentRole === 'admin';

  interface NavItem {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    adminOnly?: boolean;
    color?: string;
  }

  const baseNavItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: Home,
    },
    {
      id: 'tontines',
      label: 'Tontines',
      icon: Users,
      badge: pendingProofsCount > 0 ? pendingProofsCount : undefined,
    },
    {
      id: 'banque',
      label: 'Banque & Prêts',
      icon: Landmark,
      badge: pendingGuarantorCount > 0 ? pendingGuarantorCount : undefined,
    },
    {
      id: 'profil',
      label: 'Profil & KYC',
      icon: User,
    },
  ];

  // 5th icon if Admin mode is activated!
  const navItems: NavItem[] = isAdminActive
    ? [
        ...baseNavItems,
        {
          id: 'admin',
          label: 'Admin',
          icon: ShieldCheck,
          badge: totalAdminPending > 0 ? totalAdminPending : undefined,
          adminOnly: true,
          color: 'text-amber-400',
        },
      ]
    : baseNavItems;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 pb-safe">
      <div className={`mx-auto px-2 sm:px-4 h-16 flex items-center justify-around ${isAdminActive ? 'max-w-lg' : 'max-w-md'}`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isItemAdmin = item.adminOnly;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center ${isAdminActive ? 'w-14 sm:w-16' : 'w-16'} h-12 rounded-xl transition-all ${
                isActive
                  ? isItemAdmin
                    ? 'text-amber-400 font-bold scale-105'
                    : 'text-emerald-400 font-bold scale-105'
                  : isItemAdmin
                  ? 'text-amber-400/70 hover:text-amber-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                {item.badge && (
                  <span
                    className={`absolute -top-1.5 -right-2 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse ${
                      isItemAdmin ? 'bg-amber-500 text-slate-950 font-black' : 'bg-red-500'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] mt-1 tracking-tight truncate max-w-full font-medium">
                {item.label}
              </span>
              {isActive && (
                <div
                  className={`absolute -bottom-1 w-6 h-0.5 rounded-full ${
                    isItemAdmin ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
