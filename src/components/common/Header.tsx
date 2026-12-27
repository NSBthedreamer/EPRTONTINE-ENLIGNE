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
  Database,
  LogIn,
  LogOut,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { UserRole } from '../../types';

export const Header: React.FC = () => {
  const {
    user,
    currentRole,
    setCurrentRole,
    notifications,
    setIsNotificationsDrawerOpen,
    resetToDefaults,
    setIsAdminValidationOpen,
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
  const pendingGuarantorLoans = loans.filter((l) => l.status === 'en_attente_garant').length;

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-950/40 font-bold">
            <Coins className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg text-white tracking-tight">TontinePro</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold px-1.5 py-0.5 rounded-full">
                Saison 2026
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Gestion de Tontine & Prêts Solidaires
            </p>
          </div>
        </div>

        {/* Center / Role Switcher & Badges */}
        <div className="flex items-center gap-2">
          {/* Role selector dropdown */}
          <div className="relative group">
            <button
              type="button"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-slate-600 text-xs text-slate-200 transition"
            >
              {currentRole === 'membre' && (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="font-medium hidden sm:inline">Rôle :</span>
                  <span className="font-semibold text-emerald-400">{user.name || 'Membre'}</span>
                </>
              )}
              {currentRole === 'admin' && (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span className="font-medium hidden sm:inline">Rôle :</span>
                  <span className="font-semibold text-amber-400">Trésorier / Admin</span>
                </>
              )}
              {currentRole === 'externe' && (
                <>
                  <Layers className="w-3.5 h-3.5 text-blue-400" />
                  <span className="font-medium hidden sm:inline">Rôle :</span>
                  <span className="font-semibold text-blue-400">Vue Demandeur Externe</span>
                </>
              )}
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {/* Dropdown Menu */}
            <div className="absolute right-0 mt-1 w-56 py-1.5 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-150 z-50">
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Changer de perspective
              </div>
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
                onClick={() => setCurrentRole('admin')}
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

          {/* Admin Queue Quick Button if proofs exist */}
          {pendingProofsCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setCurrentRole('admin');
                setActiveTab('admin');
              }}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold hover:bg-amber-500/20 transition animate-pulse"
              title="Ouvrir l'Espace Admin pour validation"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{pendingProofsCount} preuve{pendingProofsCount > 1 ? 's' : ''} à valider</span>
            </button>
          )}

          {/* Cloud Firestore Status Badge */}
          <div
            className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-medium"
            title="Base de données Cloud Firestore connectée en temps réel"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <Database className="w-3 h-3 text-emerald-400" />
            <span className="font-semibold hidden lg:inline">Cloud Firestore</span>
          </div>

          {/* Auth button */}
          {firebaseUser ? (
            <div className="flex items-center gap-1 bg-slate-800/80 border border-slate-700/80 rounded-xl px-2 py-1">
              <span className="text-[10px] font-bold text-emerald-400 hidden sm:inline max-w-[80px] truncate">
                {firebaseUser.displayName || firebaseUser.email?.split('@')[0]}
              </span>
              <button
                type="button"
                onClick={() => signOutUser()}
                className="p-1 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-red-400 transition"
                title="Déconnexion Firebase"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition shadow-sm"
              title="Connexion ou Inscription Firebase"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Connexion</span>
            </button>
          )}

          {/* Notifications Bell */}
          <button
            type="button"
            onClick={() => setIsNotificationsDrawerOpen(true)}
            className="relative p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
            title="Centre de notifications"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center animate-bounce shadow-md">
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
            aria-label="Vider le cache local"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
