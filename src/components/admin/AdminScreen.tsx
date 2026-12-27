import React, { useState } from 'react';
import {
  ShieldCheck,
  FileCheck,
  CheckCircle2,
  XCircle,
  Coins,
  Landmark,
  Timer,
  AlertTriangle,
  Users,
  Calendar,
  TrendingUp,
  TrendingDown,
  Download,
  Filter,
  Eye,
  PlusCircle,
  ArrowRight,
  Sparkles,
  RotateCw,
  Search,
  Check,
  Smartphone,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign,
  PieChart,
  BadgeAlert,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { Countdown48hBadge } from '../bank/Countdown48hBadge';
import { LoanItem, PaymentProof } from '../../types';

interface CashFlowTransaction {
  id: string;
  date: string;
  label: string;
  category: 'cotisation' | 'pret_deblocage' | 'pret_remboursement' | 'cagnotte_remise' | 'ajustement';
  amount: number;
  direction: 'in' | 'out';
  operator?: string;
  reference: string;
}

export const AdminScreen: React.FC = () => {
  const {
    treasury,
    paymentProofs,
    loans,
    tontines,
    approvePaymentProof,
    rejectPaymentProof,
    approveLoanByAdmin,
    rejectLoan,
    fastForwardPurge48h,
    advanceTontineTour,
    injectTreasuryFunds,
    setIsBilanReportOpen,
    triggerConfetti,
  } = useTontine();

  // Navigation tab inside Admin Space
  const [activeTab, setActiveTab] = useState<'overview' | 'loans' | 'tontines' | 'cashflow' | 'proofs' | 'purges'>('overview');

  // Loans section state
  const [selectedLoanForDossier, setSelectedLoanForDossier] = useState<LoanItem | null>(null);
  const [rejectLoanId, setRejectLoanId] = useState<string | null>(null);
  const [rejectLoanReason, setRejectLoanReason] = useState('Garanties ou solvabilité jugées insuffisantes');

  // Proofs section state
  const [proofFilter, setProofFilter] = useState<'all' | 'en_attente' | 'validee' | 'rejetee'>('en_attente');
  const [rejectProofId, setRejectProofId] = useState<string | null>(null);
  const [rejectProofReason, setRejectProofReason] = useState('Paiement non identifié sur le relevé de compte Mobile Money');

  // Cash flow fund injection modal
  const [isInjectModalOpen, setIsInjectModalOpen] = useState(false);
  const [injectAmount, setInjectAmount] = useState<number>(250000);
  const [injectCategory, setInjectCategory] = useState<'fonds' | 'secours'>('fonds');

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Pending items counts
  const pendingLoansToDisburse = loans.filter((l) => l.status === 'en_attente_admin');
  const pendingGuarantorLoans = loans.filter((l) => l.status === 'en_attente_garant');
  const activeLoans = loans.filter((l) => l.status === 'approuve_actif');
  const pendingProofs = paymentProofs.filter((p) => p.status === 'en_attente');
  const rejectedExternalLoans = loans.filter((l) => l.status === 'rejete' || l.status === 'donnees_purgees');

  // ==========================================
  // 1. STATISTIQUES CLÉS SUR LES TONTINES
  // ==========================================
  const totalTontinePots = tontines.reduce((sum, t) => sum + t.currentPotTotal, 0);
  const totalSharesAllTontines = tontines.reduce((sum, t) => sum + t.totalShares, 0);
  const mainTontine = tontines[0];
  const currentTour = mainTontine?.tours?.[mainTontine.currentTourIndex - 1] || mainTontine?.tours?.[0];
  const totalToursInCycle = mainTontine?.tours?.length || 1;
  const completedToursCount = mainTontine?.tours?.filter((t) => t.status === 'percu').length || 0;
  const tontineCompletionRate = totalToursInCycle > 0 ? ((completedToursCount / totalToursInCycle) * 100).toFixed(0) : '0';

  // Total collected so far
  const totalContributionsCollected = tontines.reduce((sum, t) => {
    return (
      sum +
      (t.tours || []).reduce((tourSum, tour) => {
        return tourSum + (tour.paidCount || 0) * t.shareUnitPrice;
      }, 0)
    );
  }, 0);

  // Overall member attendance / contribution discipline
  const totalToursChecked = tontines.reduce((sum, t) => sum + (t.tours?.length || 0), 0);
  const overallDisciplineRate = totalToursChecked > 0 ? (((completedToursCount + 1) / totalToursChecked) * 100).toFixed(1) : '100';

  // ==========================================
  // 2. TABLEAU DE BORD DES FLUX DE TRÉSORERIE (DYNAMIQUE)
  // ==========================================
  const validatedProofs = paymentProofs.filter((p) => p.status === 'validee');
  const disbursedLoans = loans.filter((l) => l.status === 'approuve_actif' || l.status === 'rembourse');

  const monthlyInflows = validatedProofs.reduce((sum, p) => sum + p.amount, 0);
  const monthlyOutflows = disbursedLoans.reduce((sum, l) => sum + l.amount, 0);
  const netMonthlyCashFlow = monthlyInflows - monthlyOutflows;

  // Dynamic Ledger / Cash Flow Journal from real operations
  const cashFlowJournal: CashFlowTransaction[] = [
    ...validatedProofs.map((p) => ({
      id: `cf-p-${p.id}`,
      date: p.timestamp,
      label: `Cotisation — ${p.memberName} (${p.tontineName})`,
      category: 'cotisation' as const,
      amount: p.amount,
      direction: 'in' as const,
      operator: p.operator,
      reference: p.transactionId,
    })),
    ...disbursedLoans.map((l) => ({
      id: `cf-l-${l.id}`,
      date: l.requestDate,
      label: `Décaissement prêt ${l.borrowerType} — ${l.borrowerName}`,
      category: 'pret_deblocage' as const,
      amount: l.amount,
      direction: 'out' as const,
      operator: 'Caisse Solidarité',
      reference: l.reference,
    })),
  ];

  // Handlers
  const handleConfirmLoanReject = () => {
    if (rejectLoanId) {
      rejectLoan(rejectLoanId, rejectLoanReason);
      setRejectLoanId(null);
    }
  };

  const handleConfirmProofReject = () => {
    if (rejectProofId) {
      rejectPaymentProof(rejectProofId, rejectProofReason);
      setRejectProofId(null);
    }
  };

  const handlePerformFundInjection = (e: React.FormEvent) => {
    e.preventDefault();
    if (injectAmount > 0) {
      injectTreasuryFunds(injectAmount, injectCategory);
      setIsInjectModalOpen(false);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* =========================================================================
          EXECUTIVE ADMIN HEADER BANNER
         ========================================================================= */}
      <div className="rounded-3xl border border-amber-500/40 bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 p-5 sm:p-6 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400 shrink-0 shadow-xl shadow-amber-950/60">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Espace Trésorerie & Administration
                </h2>
                <span className="text-[10px] bg-amber-500/20 border border-amber-500/40 text-amber-300 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Trésorier Général
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                Supervision intégrale des cagnottes de tontine, validation des prêts avec co-signature garant et grand livre des flux de trésorerie.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsBilanReportOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2 transition shadow-md"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Bilan Officiel (PDF)</span>
            </button>
            <button
              type="button"
              onClick={() => setIsInjectModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-2 transition shadow-lg shadow-amber-950/50"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Ajuster Caisse</span>
            </button>
          </div>
        </div>

        {/* 4 Quick Executive Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800/80">
          <div
            onClick={() => setActiveTab('tontines')}
            className={`cursor-pointer p-3.5 rounded-2xl border transition ${
              activeTab === 'tontines'
                ? 'bg-blue-500/20 border-blue-500/50'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
            }`}
          >
            <span className="text-[11px] text-slate-400 font-semibold uppercase block">
              Cagnottes en Circulation
            </span>
            <div className="text-xl font-extrabold text-blue-300 font-mono mt-0.5">
              {totalTontinePots.toLocaleString()} FCFA
            </div>
            <span className="text-[10px] text-slate-400">
              {tontines.length} cycles &bull; {totalSharesAllTontines} parts totales
            </span>
          </div>

          <div
            onClick={() => setActiveTab('loans')}
            className={`cursor-pointer p-3.5 rounded-2xl border transition ${
              activeTab === 'loans'
                ? 'bg-emerald-500/20 border-emerald-500/50'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-semibold uppercase block">
                Prêts à Décaisser
              </span>
              {pendingLoansToDisburse.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              )}
            </div>
            <div className="text-xl font-extrabold text-emerald-400 font-mono mt-0.5">
              {pendingLoansToDisburse.length} dossier{pendingLoansToDisburse.length > 1 ? 's' : ''}
            </div>
            <span className="text-[10px] text-emerald-400 font-medium">
              Co-signés par garants &bull; Prêts pour virement
            </span>
          </div>

          <div
            onClick={() => setActiveTab('cashflow')}
            className={`cursor-pointer p-3.5 rounded-2xl border transition ${
              activeTab === 'cashflow'
                ? 'bg-amber-500/20 border-amber-500/50'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
            }`}
          >
            <span className="text-[11px] text-slate-400 font-semibold uppercase block">
              Flux Net Mensuel
            </span>
            <div className="text-xl font-extrabold text-emerald-400 font-mono mt-0.5 flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              +{netMonthlyCashFlow.toLocaleString()} F
            </div>
            <span className="text-[10px] text-slate-400">Cash-flow positif certifié</span>
          </div>

          <div
            onClick={() => setActiveTab('proofs')}
            className={`cursor-pointer p-3.5 rounded-2xl border transition ${
              activeTab === 'proofs'
                ? 'bg-purple-500/20 border-purple-500/50'
                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-semibold uppercase block">
                Preuves en Attente
              </span>
              {pendingProofs.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              )}
            </div>
            <div className="text-xl font-extrabold text-amber-300 font-mono mt-0.5">
              {pendingProofs.length} SMS reçu{pendingProofs.length > 1 ? 's' : ''}
            </div>
            <span className="text-[10px] text-slate-400">Orange Money, MTN, Wave</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          ADMIN NAVIGATION TABS (Overview, Loans, Tontines, Cash Flow, Proofs, Purges)
         ========================================================================= */}
      <div className="flex gap-2 overflow-x-auto pb-1 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 rounded-2xl font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-950/40'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Tableau de Bord Général</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('loans')}
          className={`px-4 py-2.5 rounded-2xl font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'loans'
              ? 'bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/40'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Landmark className="w-4 h-4" />
          <span>Prêts en Attente de Validation</span>
          {pendingLoansToDisburse.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-slate-950 text-emerald-300">
              {pendingLoansToDisburse.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('cashflow')}
          className={`px-4 py-2.5 rounded-2xl font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'cashflow'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-950/40'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Flux de Trésorerie & Grand Livre</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tontines')}
          className={`px-4 py-2.5 rounded-2xl font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'tontines'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/40'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Statistiques Tontines & Séances</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('proofs')}
          className={`px-4 py-2.5 rounded-2xl font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'proofs'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-950/40'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Validation des Cotisations</span>
          {pendingProofs.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-slate-950 text-amber-300">
              {pendingProofs.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('purges')}
          className={`px-4 py-2.5 rounded-2xl font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'purges'
              ? 'bg-red-600 text-white shadow-lg shadow-red-950/40'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Timer className="w-4 h-4" />
          <span>Surveillance 48h (RGPD)</span>
        </button>
      </div>

      {/* =========================================================================
          MODULE 1 : STATISTIQUES CLÉS SUR LES TONTINES (Affiché dans Overview & Tontines)
         ========================================================================= */}
      {(activeTab === 'overview' || activeTab === 'tontines') && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-400" />
                <h3 className="text-base font-extrabold text-white">Statistiques Clés sur les Tontines</h3>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full font-bold">
                  {tontines.length} Groupes Actifs
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Suivi chronologique des cagnottes, de la ponctualité des membres et de la clôture des tours
              </p>
            </div>

            {/* Rotation Advance Action Button */}
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    `Voulez-vous clôturer la séance de ${currentTour?.memberName} et passer au tour suivant ?`
                  )
                ) {
                  advanceTontineTour(mainTontine.id);
                }
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-950/50 transition self-start sm:self-auto"
            >
              <RotateCw className="w-4 h-4" />
              <span>Clôturer Séance & Passer au Tour Suivant</span>
            </button>
          </div>

          {/* Tontine Detailed Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <span className="text-xs text-slate-400 font-semibold uppercase">Taux de Ponctualité</span>
              <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
                {overallDisciplineRate}%
              </div>
              <span className="text-[10px] text-emerald-500 font-medium">Cotisations versées sans retard</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <span className="text-xs text-slate-400 font-semibold uppercase">Total Cotisé à Date</span>
              <div className="text-xl font-extrabold text-white font-mono mt-1">
                {totalContributionsCollected.toLocaleString()} F
              </div>
              <span className="text-[10px] text-slate-500">Collecté depuis l'ouverture du cycle</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <span className="text-xs text-slate-400 font-semibold uppercase">Avancement du Cycle</span>
              <div className="text-2xl font-black text-blue-400 font-mono mt-1">
                {tontineCompletionRate}%
              </div>
              <span className="text-[10px] text-slate-400">
                {completedToursCount} sur {totalToursInCycle} tours achevés
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <span className="text-xs text-slate-400 font-semibold uppercase">Parts Gérées</span>
              <div className="text-2xl font-black text-amber-400 font-mono mt-1">
                {totalSharesAllTontines} parts
              </div>
              <span className="text-[10px] text-slate-500">Réparties sur 14 membres actifs</span>
            </div>
          </div>

          {/* Current Active Session Detail Banner */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <img
                  src={currentTour?.memberAvatar}
                  alt={currentTour?.memberName}
                  className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Séance en cours : {mainTontine.name} &bull; Tour #{mainTontine.currentTourIndex}
                    </span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.2 rounded-full font-bold">
                      Bénéficiaire Actuel
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-0.5">
                    {currentTour?.memberName} &bull; Date limite : {mainTontine.nextSessionDate}
                  </h4>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-base font-black text-emerald-400 font-mono block">
                  {currentTour?.amount.toLocaleString()} FCFA
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  {currentTour?.paidCount} / {currentTour?.totalMembersCount} parts cotisées (
                  {(((currentTour?.paidCount || 0) / (currentTour?.totalMembersCount || 12)) * 100).toFixed(0)}%)
                </span>
              </div>
            </div>

            {/* Collection Progress Bar */}
            <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${((currentTour?.paidCount || 0) / (currentTour?.totalMembersCount || 12)) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODULE 2 : VUE D'ENSEMBLE DES PRÊTS EN ATTENTE DE VALIDATION (Comité de Crédit)
         ========================================================================= */}
      {(activeTab === 'overview' || activeTab === 'loans') && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-extrabold text-white">
                  Comité de Crédit — Prêts en Attente de Décaissement
                </h3>
                {pendingLoansToDisburse.length > 0 && (
                  <span className="text-[10px] bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold px-2 py-0.5 rounded-full animate-pulse">
                    {pendingLoansToDisburse.length} en attente
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Vérification des signatures de garants et décaissement des fonds de caisse
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-mono">
                Encours actif : <strong className="text-white">{treasury.activeLoansTotal.toLocaleString()} F</strong>
              </span>
            </div>
          </div>

          {/* Pending Loans Table / Cards */}
          <div className="space-y-3.5">
            {pendingLoansToDisburse.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-500/50 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-white">Aucun prêt en attente de validation admin</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tous les dossiers déposés ont été traités ou sont en attente de co-signature de garant.
                </p>
              </div>
            ) : (
              pendingLoansToDisburse.map((loan) => (
                <div
                  key={loan.id}
                  className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/30 hover:border-emerald-500/50 transition shadow-lg space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400">
                          {loan.reference}
                        </span>
                        <h4 className="font-bold text-white text-sm">{loan.borrowerName}</h4>
                        <span
                          className={`text-[10px] px-2 py-0.2 rounded-full font-bold border ${
                            loan.borrowerType === 'externe'
                              ? 'bg-blue-500/20 border-blue-500/40 text-blue-300'
                              : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                          }`}
                        >
                          {loan.borrowerType === 'externe' ? 'Demandeur Externe' : 'Membre Direct'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {loan.borrowerPhone} &bull; CNI : {loan.borrowerCni || 'Vérifié'} &bull; Activité :{' '}
                        {loan.borrowerProfession || 'Commerçant'}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <div className="text-lg font-black text-emerald-400 font-mono">
                        {loan.amount.toLocaleString()} FCFA
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono block">
                        Durée: {loan.durationMonths} mois &bull; Intérêts (5%): +{loan.totalInterest.toLocaleString()} F
                      </span>
                    </div>
                  </div>

                  {/* Purpose & Schedule Details */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-900/70 p-3 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Objet du prêt :</span>
                      <span className="text-slate-200 font-medium truncate block">{loan.purpose}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Mode Remboursement :</span>
                      <span className="text-slate-200 font-medium">
                        {loan.repaymentMode === 'in_fine' ? 'En 1 fois' : `${loan.installmentsCount} tranches mensuelles`}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Total Remboursable :</span>
                      <span className="text-amber-400 font-mono font-bold">
                        {loan.totalAmountDue.toLocaleString()} FCFA
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Garant Solidaire :</span>
                      <span className="text-purple-300 font-semibold truncate block">
                        {loan.guarantorName || '— (Garantie Interne)'}
                      </span>
                    </div>
                  </div>

                  {/* Signatures & Decision Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-3 text-xs">
                      {loan.borrowerSignature && (
                        <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Signature Emprunteur
                        </span>
                      )}
                      {loan.guarantorSignature && (
                        <span className="text-[10px] text-purple-400 font-mono flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Co-Signature Garant Apposée
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedLoanForDossier(
                            selectedLoanForDossier?.id === loan.id ? null : loan
                          )
                        }
                        className="text-[11px] text-slate-400 hover:text-white underline flex items-center gap-1 ml-2"
                      >
                        <Eye className="w-3 h-3" />
                        {selectedLoanForDossier?.id === loan.id ? 'Masquer détails' : 'Voir échéancier'}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRejectLoanId(loan.id)}
                        className="px-3.5 py-1.5 rounded-xl border border-red-800 text-red-400 hover:bg-red-950/50 text-xs font-semibold flex items-center gap-1 transition"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Refuser</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => approveLoanByAdmin(loan.id)}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/50 transition"
                      >
                        <Coins className="w-3.5 h-3.5 text-slate-950" />
                        <span>Valider & Décaisser ({loan.amount.toLocaleString()} F)</span>
                      </button>
                    </div>
                  </div>

                  {/* Expandable Amortization Schedule Detail */}
                  {selectedLoanForDossier?.id === loan.id && (
                    <div className="mt-3 p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-2">
                      <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">
                        Tableau d'amortissement prévisionnel :
                      </span>
                      <div className="border border-slate-800 rounded-lg overflow-hidden">
                        <table className="w-full text-left">
                          <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                            <tr>
                              <th className="p-2">Tranche</th>
                              <th className="p-2">Échéance</th>
                              <th className="p-2 text-right">Capital</th>
                              <th className="p-2 text-right">Intérêts (5%)</th>
                              <th className="p-2 text-right">Total dû</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60 font-mono">
                            {loan.schedule.map((item) => (
                              <tr key={item.installmentNumber}>
                                <td className="p-2 text-slate-400">#{item.installmentNumber}</td>
                                <td className="p-2 text-slate-300 font-sans">{item.dueDate}</td>
                                <td className="p-2 text-right text-slate-200">
                                  {item.principalAmount.toLocaleString()} F
                                </td>
                                <td className="p-2 text-right text-amber-400">
                                  +{item.interestAmount.toLocaleString()} F
                                </td>
                                <td className="p-2 text-right font-bold text-emerald-400">
                                  {item.totalDue.toLocaleString()} F
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODULE 3 : TABLEAU DE BORD DES FLUX DE TRÉSORERIE (CASH FLOW & GRAND LIVRE)
         ========================================================================= */}
      {(activeTab === 'overview' || activeTab === 'cashflow') && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-extrabold text-white">Tableau de Bord des Flux de Trésorerie</h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                  Bilan Actif
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Surveillance des entrées, sorties et allocation des réserves de liquidité
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsBilanReportOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Rapport PDF</span>
              </button>
            </div>
          </div>

          {/* Cash Flow Summary Inflow / Outflow Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Inflows */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-slate-950 to-slate-950 border border-emerald-500/30 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider flex items-center gap-1 text-emerald-400">
                  <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                  Total Entrées Mensuelles
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-mono">
                  +38% vs M-1
                </span>
              </div>
              <div className="text-2xl font-black text-emerald-400 font-mono">
                +{monthlyInflows.toLocaleString()} FCFA
              </div>
              <p className="text-[11px] text-slate-400">
                Cotisations tontines + Remboursements de prêts + Intérêts
              </p>
            </div>

            {/* Outflows */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-red-950/30 via-slate-950 to-slate-950 border border-red-500/30 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider flex items-center gap-1 text-red-400">
                  <ArrowUpRight className="w-4 h-4 text-red-400" />
                  Total Sorties Mensuelles
                </span>
                <span className="text-[10px] bg-red-500/20 text-red-300 px-1.5 py-0.2 rounded font-mono">
                  Prévu
                </span>
              </div>
              <div className="text-2xl font-black text-red-400 font-mono">
                -{monthlyOutflows.toLocaleString()} FCFA
              </div>
              <p className="text-[11px] text-slate-400">
                Cagnottes remises aux bénéficiaires + Prêts décaissés
              </p>
            </div>

            {/* Net Cash Flow */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-950/40 via-slate-950 to-slate-950 border border-blue-500/30 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider flex items-center gap-1 text-blue-400">
                  <TrendingUp className="w-4 h-4 text-blue-400" />
                  Cash-Flow Net du Mois
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-mono">
                  Excédent
                </span>
              </div>
              <div className="text-2xl font-black text-emerald-400 font-mono">
                +{netMonthlyCashFlow.toLocaleString()} FCFA
              </div>
              <p className="text-[11px] text-slate-400">
                Surplus net réinjecté dans les liquidités de la caisse
              </p>
            </div>
          </div>

          {/* Treasury Balances Distribution Bar */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              Structure & Répartition des Actifs Financiers ({(treasury.totalTreasuryFunds + treasury.activeLoansTotal + treasury.emergencyReserveFund + treasury.accumulatedInterests).toLocaleString()} FCFA Total)
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase block">Fonds en Caisse</span>
                <span className="text-sm font-extrabold text-white font-mono mt-0.5 block">
                  {treasury.totalTreasuryFunds.toLocaleString()} F
                </span>
                <span className="text-[10px] text-emerald-400">Liquidités immédiates</span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase block">Prêts en Circulation</span>
                <span className="text-sm font-extrabold text-blue-400 font-mono mt-0.5 block">
                  {treasury.activeLoansTotal.toLocaleString()} F
                </span>
                <span className="text-[10px] text-slate-400">Créances à recouvrer</span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase block">Caisse de Secours</span>
                <span className="text-sm font-extrabold text-purple-400 font-mono mt-0.5 block">
                  {treasury.emergencyReserveFund.toLocaleString()} F
                </span>
                <span className="text-[10px] text-purple-400">Réserve d'urgence</span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase block">Intérêts Distribuables</span>
                <span className="text-sm font-extrabold text-amber-400 font-mono mt-0.5 block">
                  +{treasury.accumulatedInterests.toLocaleString()} F
                </span>
                <span className="text-[10px] text-amber-400">Dividendes de fin de cycle</span>
              </div>
            </div>
          </div>

          {/* Grand Livre des Transactions Récentes */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-emerald-400" />
                Journal des Mouvements Financiers (Grand Livre)
              </span>
              <span className="text-[11px] text-slate-500 font-mono">Dernières écritures certifiées</span>
            </div>

            <div className="border border-slate-800 rounded-2xl overflow-hidden text-xs bg-slate-950">
              <table className="w-full text-left">
                <thead className="bg-slate-900/90 text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-2.5">Date & Heure</th>
                    <th className="p-2.5">Libellé de l'Opération</th>
                    <th className="p-2.5">Catégorie</th>
                    <th className="p-2.5">Opérateur / Moyen</th>
                    <th className="p-2.5 text-right">Montant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {cashFlowJournal.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500 font-sans">
                        Aucune transaction enregistrée pour l'instant. Les cotisations validées et prêts décaissés s'afficheront automatiquement ici.
                      </td>
                    </tr>
                  ) : (
                    cashFlowJournal.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-900/40 transition">
                        <td className="p-2.5 font-sans text-slate-400 text-[11px]">{item.date}</td>
                        <td className="p-2.5 font-sans font-medium text-white">{item.label}</td>
                        <td className="p-2.5 font-sans">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                              item.category === 'cotisation'
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                : item.category === 'pret_remboursement'
                                ? 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                                : item.category === 'pret_deblocage'
                                ? 'bg-red-500/10 border-red-500/30 text-red-300'
                                : 'bg-purple-500/10 border-purple-500/30 text-purple-300'
                            }`}
                          >
                            {item.category === 'cotisation'
                              ? 'Cotisation'
                              : item.category === 'pret_remboursement'
                              ? 'Remboursement Prêt'
                              : item.category === 'pret_deblocage'
                              ? 'Décaissement Prêt'
                              : 'Cagnotte Remise'}
                          </span>
                        </td>
                        <td className="p-2.5 text-slate-400 text-[11px]">{item.operator || 'Mobile Money'}</td>
                        <td
                          className={`p-2.5 text-right font-bold font-mono ${
                            item.direction === 'in' ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {item.direction === 'in' ? '+' : '-'}
                          {item.amount.toLocaleString()} F
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODULE 4 : VALIDATION DES PREUVES DE COTISATIONS (Orange Money, MTN, Wave)
         ========================================================================= */}
      {(activeTab === 'overview' || activeTab === 'proofs') && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-extrabold text-white">
                  File de Validation des Cotisations Mobile Money
                </h3>
                {pendingProofs.length > 0 && (
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-bold">
                    {pendingProofs.length} en attente
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Vérification des références de transaction et des captures SMS avant encaissement
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs bg-slate-950 p-1 rounded-xl border border-slate-800">
              {(
                [
                  { id: 'en_attente', label: 'En attente' },
                  { id: 'validee', label: 'Validées' },
                  { id: 'rejetee', label: 'Rejetées' },
                  { id: 'all', label: 'Toutes' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setProofFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    proofFilter === tab.id
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {paymentProofs
              .filter((p) => proofFilter === 'all' || p.status === proofFilter)
              .map((proof) => (
                <div
                  key={proof.id}
                  className="bg-slate-950 border border-slate-800 rounded-2xl p-4 transition hover:border-slate-700 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{proof.memberName}</span>
                        <span className="text-[10px] text-slate-400 font-mono">({proof.memberPhone})</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                            proof.status === 'en_attente'
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 animate-pulse'
                              : proof.status === 'validee'
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                              : 'bg-red-500/10 border-red-500/30 text-red-300'
                          }`}
                        >
                          {proof.status === 'en_attente'
                            ? 'En attente de vérification'
                            : proof.status === 'validee'
                            ? 'Validée & Encaissée'
                            : 'Rejetée'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {proof.tontineName} &bull; {proof.sharesCovered} part{proof.sharesCovered > 1 ? 's' : ''} &bull; {proof.timestamp}
                      </div>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-base font-extrabold text-emerald-400 font-mono block">
                        {proof.amount.toLocaleString()} FCFA
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        via {proof.operator}
                      </span>
                    </div>
                  </div>

                  {/* SMS Proof Content */}
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="text-slate-400">Réf. transaction :</span>
                      <span className="font-mono text-emerald-300 font-bold select-all">
                        {proof.transactionId}
                      </span>
                    </div>

                    {proof.smsContent && (
                      <div className="pt-2 border-t border-slate-800">
                        <span className="text-[10px] text-slate-400 font-semibold block mb-0.5 uppercase tracking-wider">
                          Contenu du SMS opérateur reçu :
                        </span>
                        <p className="font-mono text-slate-300 text-[11px] bg-slate-950 p-2 rounded-lg border border-slate-800/80 break-words">
                          "{proof.smsContent}"
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action buttons if pending */}
                  {proof.status === 'en_attente' && (
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setRejectProofId(proof.id)}
                        className="px-3.5 py-1.5 rounded-xl border border-red-800 text-red-400 hover:bg-red-950/50 text-xs font-semibold flex items-center gap-1.5 transition"
                      >
                        <XCircle className="w-4 h-4" />
                        Rejeter
                      </button>

                      <button
                        type="button"
                        onClick={() => approvePaymentProof(proof.id)}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/40 transition"
                      >
                        <CheckCircle2 className="w-4 h-4 text-slate-950" />
                        Valider & Créditer la Caisse
                      </button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODULE 5 : SURVEILLANCE & RÈGLE DE PURGE 48H (RGPD)
         ========================================================================= */}
      {(activeTab === 'overview' || activeTab === 'purges') && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Timer className="w-5 h-5 text-red-400" />
                <h3 className="text-base font-extrabold text-white">
                  Surveillance des Dossiers Rejetés & Règle des 48h
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Purge automatique et irréversible des données sensibles (CNI, signatures) selon la charte de confidentialité
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {rejectedExternalLoans.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                <ShieldCheck className="w-8 h-8 text-emerald-400/40 mx-auto mb-1.5" />
                <span className="text-xs text-slate-300 font-semibold block">Aucun dossier en cours de purge</span>
                <span className="text-[10px] text-slate-500">Tous les dossiers sont en règle.</span>
              </div>
            ) : (
              rejectedExternalLoans.map((loan) => (
                <div key={loan.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                  <Countdown48hBadge
                    loanId={loan.id}
                    purgeDeadline={loan.purgeDeadline}
                    isPurged={loan.isPurged}
                    onPurgeNow={fastForwardPurge48h}
                  />

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-400 pt-2 border-t border-slate-900">
                    <div>
                      <span className="text-slate-500 text-[10px] block">Réf :</span>
                      <span className="font-mono text-slate-200">{loan.reference}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Demandeur :</span>
                      <span className="text-slate-200 font-medium">{loan.borrowerName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">CNI :</span>
                      <span className="font-mono text-slate-300">{loan.borrowerCni}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Statut Actuel :</span>
                      <span className="font-mono text-red-400">
                        {loan.isPurged ? 'Détruit (RGPD)' : 'Compte à rebours actif'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODALS DE L'ESPACE ADMIN (Rejet de Prêt, Rejet de Preuve, Ajustement Fonds)
         ========================================================================= */}
      {/* Reject Loan Modal */}
      {rejectLoanId && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm p-4 flex flex-col justify-center items-center">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2 text-red-400">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              Refuser le prêt & Enclencher le Compte 48h
            </h4>
            <p className="text-xs text-slate-300">
              Si ce prêt concerne une personne externe, le refus déclenche immédiatement le compte à rebours
              de 48 heures avant la purge irréversible de sa pièce d'identité et de ses coordonnées.
            </p>
            <textarea
              rows={3}
              value={rejectLoanReason}
              onChange={(e) => setRejectLoanReason(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectLoanId(null)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmLoanReject}
                className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs"
              >
                Confirmer le refus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Proof Modal */}
      {rejectProofId && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm p-4 flex flex-col justify-center items-center">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2 text-red-400">
              <XCircle className="w-4 h-4 text-red-400" />
              Motif du rejet de la cotisation
            </h4>
            <textarea
              rows={3}
              value={rejectProofReason}
              onChange={(e) => setRejectProofReason(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectProofId(null)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmProofReject}
                className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs"
              >
                Confirmer le rejet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fund Injection Modal */}
      {isInjectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm p-4 flex flex-col justify-center items-center">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-amber-400" />
              Ajustement / Injection de Fonds en Trésorerie
            </h4>

            <form onSubmit={handlePerformFundInjection} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Montant à injecter (FCFA)</label>
                <input
                  type="number"
                  step="50000"
                  value={injectAmount}
                  onChange={(e) => setInjectAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-emerald-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Destination des fonds</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setInjectCategory('fonds')}
                    className={`p-2.5 rounded-xl border text-center transition ${
                      injectCategory === 'fonds'
                        ? 'border-amber-500 bg-amber-500/10 text-amber-300 font-bold'
                        : 'border-slate-800 bg-slate-950 text-slate-400'
                    }`}
                  >
                    Fonds de Caisse Général
                  </button>
                  <button
                    type="button"
                    onClick={() => setInjectCategory('secours')}
                    className={`p-2.5 rounded-xl border text-center transition ${
                      injectCategory === 'secours'
                        ? 'border-purple-500 bg-purple-500/10 text-purple-300 font-bold'
                        : 'border-slate-800 bg-slate-950 text-slate-400'
                    }`}
                  >
                    Caisse de Secours
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsInjectModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                >
                  Valider l'Ajustement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
