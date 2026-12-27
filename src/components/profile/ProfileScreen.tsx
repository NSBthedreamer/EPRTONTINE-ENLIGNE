import React from 'react';
import {
  User,
  ShieldCheck,
  Award,
  Phone,
  Mail,
  CreditCard,
  Calendar,
  CheckCircle2,
  Lock,
  Layers,
  Sparkles,
  FileText,
  RotateCcw,
  Database,
  LogIn,
  LogOut,
  Cloud,
  Key,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';

export const ProfileScreen: React.FC = () => {
  const {
    user,
    currentRole,
    setCurrentRole,
    treasury,
    tontines,
    resetToDefaults,
    triggerConfetti,
    firebaseUser,
    isCloudConnected,
    setIsAuthModalOpen,
    signOutUser,
  } = useTontine();

  return (
    <div className="space-y-6 pb-24">
      {/* Profile Header Card */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow-xl"
              />
              <span className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-slate-900 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-slate-950 stroke-[3]" />
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-white">{user.name}</h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  KYC Vérifié
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Identifiant : {user.cniNumber} &bull; Vérifié le {user.kycVerifiedDate}
              </p>
              <div className="flex items-center gap-3 text-xs text-slate-400 pt-0.5">
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  {user.phone}
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  {user.email}
                </span>
              </div>
            </div>
          </div>

          {/* Reputation Score Badge */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-950 border border-emerald-500/40 text-center sm:text-right shrink-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
              Score de Réputation
            </span>
            <div className="flex items-center justify-center sm:justify-end gap-1.5 mt-0.5">
              <Award className="w-6 h-6 text-emerald-400" />
              <span className="text-3xl font-black text-white font-mono">
                {user.reputationScore}%
              </span>
            </div>
            <span className="text-[10px] text-emerald-300/80 block mt-0.5">
              Statut Solvable &bull; 0 Défaillance
            </span>
          </div>
        </div>
      </div>

      {/* FIREBASE AUTHENTICATION & REALTIME DATABASE STATUS CARD */}
      <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 p-5 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Database className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <span>Base de Données & Authentification Cloud</span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Firestore Temps Réel
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Synchronisation bidirectionnelle instantanée des cagnottes, cotisations et prêts solidaires.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px] font-mono text-slate-400">
              <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800">
                Projet : <strong className="text-emerald-400 font-sans">funky-provider-75p7n</strong>
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800">
                DB : <strong className="text-slate-300 font-sans">ai-studio-tontineprogestio</strong>
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800">
                Auth : <strong className="text-slate-300 font-sans">Google + Email/Mot de passe</strong>
              </span>
            </div>
          </div>

          {/* User Session Action */}
          <div className="shrink-0 flex items-center gap-2">
            {firebaseUser ? (
              <div className="flex flex-col items-start sm:items-end gap-1">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-emerald-500/30 text-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <div className="text-left sm:text-right">
                    <div className="font-bold text-white leading-tight">
                      {firebaseUser.displayName || firebaseUser.email}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      UID: {firebaseUser.uid.slice(0, 10)}...
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAuthModalOpen(true)}
                    className="text-xs text-emerald-400 hover:text-emerald-300 underline font-medium"
                  >
                    Gérer le compte
                  </button>
                  <span className="text-slate-600">&bull;</span>
                  <button
                    type="button"
                    onClick={() => signOutUser()}
                    className="text-xs text-red-400 hover:text-red-300 font-medium flex items-center gap-1"
                  >
                    <LogOut className="w-3 h-3" />
                    Déconnexion
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-lg shadow-emerald-950/40 flex items-center gap-2 transition"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Se Connecter / S'Inscrire</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* REPUTATION SCORE BREAKDOWN */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-400" />
          Indicateurs de Confiance & Réputation (98%)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400">Ponctualité Cotisations</span>
              <span className="text-emerald-400 font-bold font-mono">100%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5">
              <div className="bg-emerald-500 h-full rounded-full w-full" />
            </div>
            <span className="text-[10px] text-slate-500 mt-1.5 block">
              Toutes les cotisations versées à date
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400">Garanties Honorées</span>
              <span className="text-emerald-400 font-bold font-mono">100%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5">
              <div className="bg-emerald-500 h-full rounded-full w-full" />
            </div>
            <span className="text-[10px] text-slate-500 mt-1.5 block">
              3 cautions accordées sans aucun incident
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400">Ancienneté & Présence</span>
              <span className="text-emerald-400 font-bold font-mono">95%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5">
              <div className="bg-emerald-500 h-full rounded-full w-[95%]" />
            </div>
            <span className="text-[10px] text-slate-500 mt-1.5 block">
              Membre régulier depuis 2024
            </span>
          </div>
        </div>
      </div>

      {/* SHARES & CONTRIBUTIONS SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-400" />
            Portefeuille de Parts de Tontine
          </h4>

          <div className="space-y-2 text-xs">
            {tontines.map((t) => (
              <div
                key={t.id}
                className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between"
              >
                <div>
                  <span className="font-semibold text-white block">{t.name}</span>
                  <span className="text-[10px] text-slate-400">
                    {t.shareUnitPrice.toLocaleString()} F / part &bull; {t.frequency}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-emerald-400 font-mono block">
                    {t.userShares} part{t.userShares > 1 ? 's' : ''}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {(t.shareUnitPrice * t.userShares).toLocaleString()} F / séance
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECURITY & 48H PURGE REGULATIONS */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            Sécurité, KYC & Règle des 48h
          </h4>

          <div className="space-y-2 text-xs text-slate-300">
            <p className="leading-relaxed text-[11px] text-slate-400">
              Conformément à la charte de confidentialité et de protection des données personnelles de la tontine :
            </p>
            <ul className="space-y-1.5 text-[11px] list-disc list-inside text-slate-300">
              <li>
                <strong className="text-white">KYC Strict :</strong> Pièce d'identité et vérification physique requises avant toute attribution de part.
              </li>
              <li>
                <strong className="text-red-400">Purge Automatique 48h :</strong> Tout dossier de prêt externe rejeté déclenche un compte à rebours de 48 heures avant destruction définitive des pièces sensibles.
              </li>
              <li>
                <strong className="text-emerald-400">Signatures Horodatées :</strong> Empreinte cryptographique SHA-256 attachée à chaque consentement.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ESPACES UTILISATEUR & ROLES */}
      <div className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            Espaces & Perspectives Utilisateur
          </h4>
          <span className="text-[10px] text-slate-500">Navigation rapide</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setCurrentRole('membre');
              triggerConfetti();
            }}
            className={`p-3 rounded-2xl border text-left transition ${
              currentRole === 'membre'
                ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-bold'
                : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
            }`}
          >
            <div className="font-bold">{user.name || 'Espace Membre'}</div>
            <div className="text-[10px] text-slate-400">Cotisations, parts et prêts solidaires</div>
          </button>

          <button
            type="button"
            onClick={() => {
              setCurrentRole('admin');
              triggerConfetti();
            }}
            className={`p-3 rounded-2xl border text-left transition ${
              currentRole === 'admin'
                ? 'border-amber-500 bg-amber-500/10 text-amber-300 font-bold'
                : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
            }`}
          >
            <div className="font-bold">Espace Trésorier & Administration</div>
            <div className="text-[10px] text-slate-400">File de validation, trésorerie et conformité</div>
          </button>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Voulez-vous vider le cache local et réinitialiser l’affichage ?')) {
                resetToDefaults();
              }
            }}
            className="text-xs text-slate-400 hover:text-emerald-400 flex items-center gap-1 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Vider le cache local
          </button>
        </div>
      </div>
    </div>
  );
};
