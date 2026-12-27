import React, { useState } from 'react';
import {
  Landmark,
  Coins,
  TrendingUp,
  FileCheck2,
  Share2,
  PlusCircle,
  ShieldCheck,
  UserCheck,
  Clock,
  Printer,
  ChevronRight,
  Sparkles,
  Info,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { Countdown48hBadge } from './Countdown48hBadge';
import { LoanItem } from '../../types';

export const BankScreen: React.FC = () => {
  const {
    treasury,
    user,
    loans,
    setIsLoanRequestOpen,
    setIsExternalLoanSimulatorOpen,
    setIsBilanReportOpen,
    setIsGuarantorReviewOpen,
    setSelectedLoanForGuarantor,
    approveLoanByAdmin,
    rejectLoan,
    fastForwardPurge48h,
    currentRole,
  } = useTontine();

  const [activeFilter, setActiveFilter] = useState<'all' | 'membre' | 'externe' | 'en_attente' | 'rejete'>('all');
  const [selectedLoanDetails, setSelectedLoanDetails] = useState<LoanItem | null>(null);

  const filteredLoans = loans.filter((l) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'membre') return l.borrowerType === 'membre';
    if (activeFilter === 'externe') return l.borrowerType === 'externe';
    if (activeFilter === 'en_attente') return l.status === 'en_attente_garant' || l.status === 'en_attente_admin';
    if (activeFilter === 'rejete') return l.status === 'rejete' || l.status === 'donnees_purgees';
    return true;
  });

  const handleOpenGuarantor = (loan: LoanItem) => {
    setSelectedLoanForGuarantor(loan);
    setIsGuarantorReviewOpen(true);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Top Banner & Export PDF CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Landmark className="w-6 h-6 text-emerald-400" />
            Caisse & Prêts Solidaires
          </h2>
          <p className="text-xs text-slate-400">
            Gestion des liquidités, échéanciers, système de garant & liens éphémères
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsBilanReportOpen(true)}
          className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center justify-center gap-2 transition shadow"
        >
          <FileCheck2 className="w-4 h-4 text-emerald-400" />
          <span>📥 Exporter le Bilan (PDF)</span>
        </button>
      </div>

      {/* TREASURY BALANCE & MEMBER DIVIDENDS OVERVIEW */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <span className="text-xs uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              État Général de la Caisse &bull; Exercice 2026
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-black text-white font-mono">
                {treasury.totalTreasuryFunds.toLocaleString()} FCFA
              </span>
              <span className="text-xs text-emerald-400 font-semibold">Liquidités</span>
            </div>
            <p className="text-xs text-slate-300">
              Total des fonds disponibles en compte pour le financement de projets des membres.
            </p>
          </div>

          {/* Member's Individual Quote-part Card */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-emerald-500/30 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] text-slate-400 uppercase font-semibold block">
                Quote-Part & Dividendes Estimés ({user.name})
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-xl font-extrabold text-emerald-400 font-mono">
                  {treasury.userDividendsEstimated.toLocaleString()} F
                </span>
                <span className="text-xs text-slate-400 font-semibold font-mono">
                  ({treasury.userTreasurySharePercent}%)
                </span>
              </div>
              <span className="text-[10px] text-slate-500 block">
                Calculé au prorata de vos 2 parts sur 12
              </span>
            </div>
          </div>
        </div>

        {/* 4 Treasury Indicator Blocks */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              Intérêts Cumulés (5%)
            </span>
            <span className="text-base font-extrabold text-amber-400 font-mono mt-0.5 block">
              +{treasury.accumulatedInterests.toLocaleString()} F
            </span>
            <span className="text-[10px] text-slate-500">Gains nets générés</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              Prêts en Cours
            </span>
            <span className="text-base font-extrabold text-blue-400 font-mono mt-0.5 block">
              {treasury.activeLoansTotal.toLocaleString()} F
            </span>
            <span className="text-[10px] text-slate-500">Capital octroyé</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              Caisse de Secours
            </span>
            <span className="text-base font-extrabold text-purple-400 font-mono mt-0.5 block">
              {treasury.emergencyReserveFund.toLocaleString()} F
            </span>
            <span className="text-[10px] text-slate-500">Réserve d'imprévus</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">
              Taux Remboursement
            </span>
            <span className="text-base font-extrabold text-emerald-400 font-mono mt-0.5 block">
              100%
            </span>
            <span className="text-[10px] text-emerald-500">0 défaut de paiement</span>
          </div>
        </div>
      </div>

      {/* ACTION LAUNCHERS: Member Loan Request & External Link Generator */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Launcher 1: Member Loan Request */}
        <div
          onClick={() => setIsLoanRequestOpen(true)}
          className="group cursor-pointer p-5 rounded-3xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 transition-all shadow-xl space-y-3 relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <PlusCircle className="w-5 h-5" />
            </div>
            <span className="text-xs text-emerald-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
              Simuler & Postuler <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition">
              Demande de Prêt Membre
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Jusqu'à 1 000 000 FCFA à 5%/mois. Mode 1 fois (in fine) ou échéancier amorti avec signature
              électronique.
            </p>
          </div>
        </div>

        {/* Launcher 2: External Ephemeral Link Generator */}
        <div
          onClick={() => setIsExternalLoanSimulatorOpen(true)}
          className="group cursor-pointer p-5 rounded-3xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all shadow-xl space-y-3 relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-xs text-blue-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
              Générer un Dossier <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-white group-hover:text-blue-300 transition">
              Prêt Externe & Lien Éphémère
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Formulaire sécurisé pour non-membres avec caution solidaire obligatoire et purge 48h en cas
              de rejet.
            </p>
          </div>
        </div>
      </div>

      {/* LOANS LIST & 48H COUNTDOWNS */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">Dossiers de Prêts en Cours</h3>
            <p className="text-xs text-slate-400">
              Suivi des échéances, co-signatures de garant et délais de purge
            </p>
          </div>

          {/* Filter pills */}
          <div className="flex gap-1.5 overflow-x-auto text-xs pb-1">
            {(
              [
                { id: 'all', label: 'Tous' },
                { id: 'membre', label: 'Membres' },
                { id: 'externe', label: 'Externes' },
                { id: 'en_attente', label: 'En attente' },
                { id: 'rejete', label: 'Rejetés (48h)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`px-2.5 py-1 rounded-xl transition ${
                  activeFilter === tab.id
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-950 border border-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loan Items */}
        <div className="space-y-4">
          {filteredLoans.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-slate-950/40 border border-dashed border-slate-800 space-y-2">
              <p className="text-sm font-semibold text-slate-300">Aucun dossier de prêt enregistré</p>
              <p className="text-xs text-slate-500">
                Utilisez les boutons « Demander un Prêt » ou « Prêt Externe & Lien Éphémère » pour initier une demande.
              </p>
            </div>
          ) : (
            filteredLoans.map((loan) => {
              const isExternal = loan.borrowerType === 'externe';
              const isPendingGuarantor = loan.status === 'en_attente_garant';
              const isRejected = loan.status === 'rejete';
              const isPurged = loan.status === 'donnees_purgees';

            return (
              <div
                key={loan.id}
                className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-3 transition hover:border-slate-700"
              >
                {/* 48h Countdown for rejected external loans */}
                {isRejected && isExternal && (
                  <Countdown48hBadge
                    loanId={loan.id}
                    purgeDeadline={loan.purgeDeadline}
                    isPurged={loan.isPurged}
                    onPurgeNow={fastForwardPurge48h}
                  />
                )}

                {/* Top Info Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      {loan.reference}
                    </span>
                    <span className="font-bold text-white text-sm">{loan.borrowerName}</span>
                    <span
                      className={`text-[10px] px-2 py-0.2 rounded-full font-semibold border ${
                        isExternal
                          ? 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      }`}
                    >
                      {isExternal ? 'Demandeur Externe' : 'Membre Interne'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold text-emerald-400 font-mono">
                      {loan.amount.toLocaleString()} FCFA
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                        loan.status === 'approuve_actif'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : loan.status === 'en_attente_garant'
                          ? 'bg-purple-500/10 border-purple-500/30 text-purple-300 animate-pulse'
                          : loan.status === 'en_attente_admin'
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                          : loan.status === 'rejete'
                          ? 'bg-red-500/10 border-red-500/30 text-red-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {loan.status === 'approuve_actif'
                        ? 'Actif & Décaissé'
                        : loan.status === 'en_attente_garant'
                        ? 'Attente Co-Signature Garant'
                        : loan.status === 'en_attente_admin'
                        ? 'Attente Déblocage Admin'
                        : loan.status === 'rejete'
                        ? 'Rejeté (Délai 48h)'
                        : 'Données Purgées (RGPD)'}
                    </span>
                  </div>
                </div>

                {/* Details Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-400 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Objet du Prêt :</span>
                    <span className="text-slate-200 truncate block">{loan.purpose}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Mode Remboursement :</span>
                    <span className="text-slate-200 font-medium">
                      {loan.repaymentMode === 'in_fine' ? 'En 1 fois' : `${loan.installmentsCount} tranches`}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Intérêts (5%/m) :</span>
                    <span className="text-amber-400 font-mono">+{loan.totalInterest.toLocaleString()} F</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Garant Solidaire :</span>
                    <span className="text-purple-300 font-medium">
                      {loan.guarantorName || '— (Interne)'}
                    </span>
                  </div>
                </div>

                {/* Schedule preview & signatures */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      Échéance finale : {loan.dueDate}
                    </span>
                    {loan.borrowerSignatureTimestamp && (
                      <span className="text-[10px] text-emerald-400 font-mono">
                        Signé électroniquement
                      </span>
                    )}
                  </div>

                  {/* Actions according to status and role */}
                  <div className="flex items-center gap-2">
                    {/* If pending guarantor and user is guarantor or member */}
                    {isPendingGuarantor && (
                      <button
                        type="button"
                        onClick={() => handleOpenGuarantor(loan)}
                        className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow"
                      >
                        <UserCheck className="w-4 h-4" />
                        Examiner & Co-signer
                      </button>
                    )}

                    {/* Admin actions if pending admin */}
                    {loan.status === 'en_attente_admin' && (
                      <>
                        <button
                          type="button"
                          onClick={() => rejectLoan(loan.id)}
                          className="px-2.5 py-1.5 rounded-xl border border-red-800 text-red-400 hover:bg-red-950/40 text-xs font-semibold"
                        >
                          Rejeter
                        </button>
                        <button
                          type="button"
                          onClick={() => approveLoanByAdmin(loan.id)}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-bold"
                        >
                          Décaisser le Prêt
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        </div>
      </div>
    </div>
  );
};
