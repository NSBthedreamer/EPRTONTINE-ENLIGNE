import React from 'react';
import {
  Bell,
  Coins,
  ShieldCheck,
  UserCheck,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Layers,
  Landmark,
  TrendingUp,
  Database,
  LogIn,
  LogOut,
  Cloud,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';

export const DesktopTopBar: React.FC = () => {
  const {
    activeTab,
    currentRole,
    setCurrentRole,
    user,
    treasury,
    notifications,
    setIsNotificationsDrawerOpen,
    resetToDefaults,
    paymentProofs,
    loans,
    setActiveTab,
    isCloudConnected,
    firebaseUser,
    setIsAuthModalOpen,
    signOutUser,
  } = useTontine();

  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const pendingProofsCount = paymentProofs.filter((p) => p.status === 'en_attente').length;

  const tabTitles: Record<string, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Tableau de Bord & Vue d’Ensemble',
      subtitle: 'Suivi de la cagnotte, cotisations et prochain bénéficiaire',
    },
    tontines: {
      title: 'Gestion des Tontines & Roulement',
      subtitle: 'Calendrier de ramassage, parts multiples et simulateur USSD',
    },
    banque: {
      title: 'Banque, Caisse & Prêts Solidaires',
      subtitle: 'Tableaux d’amortissement, cautions solidaires et liens éphémères',
    },
    profil: {
      title: 'Profil Membre & Conformité KYC',
      subtitle: 'Score de réputation 98%, garanties accordées et règles de confidentialité 48h',
    },
    admin: {
      title: 'Espace Administration & Trésorerie',
      subtitle: 'File de validation Mobile Money, décaissement des prêts et purges RGPD',
    },
  };

  const currentTabInfo = tabTitles[activeTab] || tabTitles.dashboard;

  return (
    <header className="h-16 px-6 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-20">
      {/* Breadcrumb / Title */}
      <div>
        <h1 className="text-base font-extrabold text-white tracking-tight flex items-center gap-2">
          <span>{currentTabInfo.title}</span>
        </h1>
        <p className="text-[11px] text-slate-400 hidden sm:block">
          {currentTabInfo.subtitle}
        </p>
      </div>

      {/* Ticker & Actions */}
      <div className="flex items-center gap-3">
        {/* Treasury Ticker */}
        <div className="hidden xl:flex items-center gap-3 px-3.5 py-1.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs">
          <div className="flex items-center gap-1.5">
            <Landmark className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Caisse :</span>
            <span className="font-mono font-bold text-white">
              {treasury.totalTreasuryFunds.toLocaleString()} F
            </span>
          </div>
          <span className="text-slate-700">|</span>
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Intérêts (5%) :</span>
            <span className="font-mono font-bold text-amber-300">
              +{treasury.accumulatedInterests.toLocaleString()} F
            </span>
          </div>
        </div>

        {/* Role Selector Pill */}
        <div className="relative group">
          <button
            type="button"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-slate-600 text-xs text-slate-200 transition"
          >
            {currentRole === 'membre' && (
              <>
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-medium hidden md:inline">Rôle :</span>
                <span className="font-semibold text-emerald-400">{user.name || 'Membre'}</span>
              </>
            )}
            {currentRole === 'admin' && (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-medium hidden md:inline">Rôle :</span>
                <span className="font-semibold text-amber-400">Trésorier / Admin</span>
              </>
            )}
            {currentRole === 'externe' && (
              <>
                <Layers className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-medium hidden md:inline">Rôle :</span>
                <span className="font-semibold text-blue-400">Demandeur Externe</span>
              </>
            )}
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {/* Dropdown Menu */}
          <div className="absolute right-0 mt-1 w-56 py-1.5 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-150 z-50">
            <button
              type="button"
              onClick={() => setCurrentRole('membre')}
              className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-800 transition ${
                currentRole === 'membre' ? 'text-emerald-400 font-bold bg-slate-800/50' : 'text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <div>
                  <div>{user.name || 'Membre Titulaire'}</div>
                  <div className="text-[10px] text-slate-400 font-normal">Espace cotisations & parts</div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setCurrentRole('admin');
                setActiveTab('admin');
              }}
              className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-800 transition ${
                currentRole === 'admin' ? 'text-amber-400 font-bold bg-slate-800/50' : 'text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <div>
                  <div>Trésorier / Admin</div>
                  <div className="text-[10px] text-slate-400 font-normal">Validation des cotisations & caisse</div>
                </div>
              </div>
              {pendingProofsCount > 0 && (
                <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded-full font-bold">
                  {pendingProofsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCurrentRole('externe')}
              className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-800 transition ${
                currentRole === 'externe' ? 'text-blue-400 font-bold bg-slate-800/50' : 'text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-400" />
                <div>
                  <div>Demandeur Externe</div>
                  <div className="text-[10px] text-slate-400 font-normal">Formulaire public sécurisé</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Cloud Firestore Status Badge */}
        <div
          className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 font-medium"
          title="Base de données Cloud Firestore connectée en temps réel"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <Database className="w-3 h-3 text-emerald-400" />
          <span className="font-semibold">Firestore Cloud</span>
        </div>

        {/* Auth / Account button */}
        {firebaseUser ? (
          <div className="flex items-center gap-1.5 bg-slate-800/80 border border-slate-700/80 rounded-xl px-2.5 py-1">
            <div className="text-left hidden 2xl:block">
              <div className="text-[11px] font-bold text-white leading-tight truncate max-w-[100px]">
                {firebaseUser.displayName || firebaseUser.email?.split('@')[0]}
              </div>
              <div className="text-[9px] text-emerald-400 font-mono">Connecté</div>
            </div>
            <button
              type="button"
              onClick={() => signOutUser()}
              className="p-1 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-red-400 transition"
              title="Se déconnecter de Firebase"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm shadow-emerald-950/40"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Connexion / Inscription</span>
          </button>
        )}

        {/* Notifications Bell */}
        <button
          type="button"
          onClick={() => setIsNotificationsDrawerOpen(true)}
          className="relative p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
          title="Centre de notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadNotifications > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce shadow">
              {unreadNotifications}
            </span>
          )}
        </button>

        {/* Clear Local Cache button */}
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Voulez-vous vider le cache local et réinitialiser l’affichage ?')) {
              resetToDefaults();
            }
          }}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition"
          title="Vider le cache local"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
