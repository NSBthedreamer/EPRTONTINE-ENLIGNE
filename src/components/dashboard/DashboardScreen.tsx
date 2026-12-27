import React from 'react';
import {
  Coins,
  TrendingUp,
  Zap,
  Calendar,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Landmark,
  UserCheck,
  Award,
  Sparkles,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { Countdown48hBadge } from '../bank/Countdown48hBadge';

export const DashboardScreen: React.FC = () => {
  const {
    user,
    treasury,
    tontines,
    loans,
    paymentProofs,
    setIsUssdPaymentOpen,
    setSelectedTontineForPayment,
    setIsGuarantorReviewOpen,
    setSelectedLoanForGuarantor,
    setActiveTab,
    fastForwardPurge48h,
  } = useTontine();

  const mainTontine = tontines[0];
  const currentTour = mainTontine?.tours?.[mainTontine.currentTourIndex - 1] || mainTontine?.tours?.[0];
  const userTour = mainTontine?.tours?.find((t) => t.memberId === user.id);
  const userShares = mainTontine?.userShares || 1;
  const userSessionAmount = (mainTontine?.shareUnitPrice || 25000) * userShares;

  // Check pending guarantor loan for alert banner
  const pendingGuarantorLoan = loans.find((l) => l.status === 'en_attente_garant');
  // Check rejected loan with 48h countdown
  const rejectedExternalLoan = loans.find(
    (l) => l.status === 'rejete' && l.borrowerType === 'externe' && !l.isPurged
  );

  const handleQuickPay = () => {
    setSelectedTontineForPayment(mainTontine);
    setIsUssdPaymentOpen(true);
  };

  const handleOpenGuarantorReview = () => {
    if (pendingGuarantorLoan) {
      setSelectedLoanForGuarantor(pendingGuarantorLoan);
      setIsGuarantorReviewOpen(true);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Welcome & Member Status Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/50 border border-slate-800 p-5 sm:p-6 shadow-xl">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-500/40 shadow-md"
              />
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-slate-900 flex items-center justify-center">
                <CheckCircle2 className="w-2.5 h-2.5 text-slate-950 stroke-[3]" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-white">{user.name}</h2>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" />
                  KYC Vérifié
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Membre Titulaire &bull; {user.cniNumber} &bull; Score Réputation :{' '}
                <strong className="text-emerald-400">{user.reputationScore}%</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3.5 py-2 rounded-2xl bg-slate-800/80 border border-slate-700/60 text-right">
              <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                Quote-Part Caisse
              </span>
              <span className="text-sm font-bold text-emerald-400 font-mono">
                {treasury.userTreasurySharePercent}% ({treasury.userDividendsEstimated.toLocaleString()} F)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ALERT BANNER 1: Pending Guarantor Co-Signature */}
      {pendingGuarantorLoan && (
        <div className="rounded-2xl border border-purple-500/50 bg-gradient-to-r from-purple-950/60 to-slate-900 p-4 shadow-lg flex items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold uppercase text-purple-300 tracking-wider">
                  Action Requise : Caution Solidaire
                </span>
                <span className="text-[10px] bg-purple-900/80 text-purple-200 px-1.5 py-0.2 rounded font-mono">
                  Prêt Externe
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                <strong>{pendingGuarantorLoan.borrowerName}</strong> sollicite{' '}
                <strong>{pendingGuarantorLoan.amount.toLocaleString()} FCFA</strong> avec vous comme garant.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleOpenGuarantorReview}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shrink-0 flex items-center gap-1 transition shadow-md"
          >
            <span>Examiner & Signer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ALERT BANNER 2: 48h Countdown on Rejected External Loan */}
      {rejectedExternalLoan && (
        <Countdown48hBadge
          loanId={rejectedExternalLoan.id}
          purgeDeadline={rejectedExternalLoan.purgeDeadline}
          isPurged={rejectedExternalLoan.isPurged}
          onPurgeNow={fastForwardPurge48h}
        />
      )}

      {/* MAIN CALLOUT: Next Contribution & Quick Pay Button */}
      <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-900 p-5 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
              <Clock className="w-3.5 h-3.5" />
              Séance en cours &bull; Prochain Tour : {mainTontine?.nextSessionDate || 'À définir'}
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Cotisation Tontine : {mainTontine?.name || 'Tontine Principale'}
            </h3>
            <p className="text-xs text-slate-300 max-w-md">
              Vous détenez <strong className="text-emerald-400">{userShares} part{userShares > 1 ? 's' : ''}</strong> ({(mainTontine?.shareUnitPrice || 25000).toLocaleString()} FCFA &times; {userShares} ={' '}
              <strong className="text-white">{userSessionAmount.toLocaleString()} FCFA</strong> par séance). Cagnotte pour{' '}
              <strong>{currentTour?.memberName || 'Bénéficiaire'}</strong>.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">
              {userSessionAmount.toLocaleString()} FCFA
            </span>
            <button
              type="button"
              onClick={handleQuickPay}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60 transition transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Zap className="w-4 h-4 fill-slate-950" />
              ⚡ Payer ma Cotisation (USSD)
            </button>
          </div>
        </div>

        {/* Progress of the session */}
        <div className="mt-5 pt-4 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400">
              Cotisations collectées pour ce tour ({currentTour?.memberName}) :
            </span>
            <span className="font-mono font-bold text-slate-200">
              {currentTour?.paidCount} / {currentTour?.totalMembersCount} parts payées
            </span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
              style={{
                width: `${((currentTour?.paidCount || 0) / (currentTour?.totalMembersCount || 12)) * 100}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Grid of Key Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total Treasury */}
        <div
          onClick={() => setActiveTab('banque')}
          className="cursor-pointer group p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold uppercase">Fonds Caisse</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Landmark className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-white font-mono">
            {treasury.totalTreasuryFunds.toLocaleString()} F
          </div>
          <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
            <TrendingUp className="w-3 h-3" />
            Actifs disponibles
          </span>
        </div>

        {/* Card 2: Accumulated Interest */}
        <div
          onClick={() => setActiveTab('banque')}
          className="cursor-pointer group p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 transition shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold uppercase">Intérêts Prêts</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-amber-400 font-mono">
            +{treasury.accumulatedInterests.toLocaleString()} F
          </div>
          <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
            Générés à 5% / mois
          </span>
        </div>

        {/* Card 3: Next Beneficiary Pot */}
        <div
          onClick={() => setActiveTab('tontines')}
          className="cursor-pointer group p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/40 transition shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold uppercase">Votre Cagnotte</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-blue-300 font-mono">
            300 000 FCFA
          </div>
          <span className="text-[11px] text-blue-400 flex items-center gap-1 mt-1">
            <Calendar className="w-3 h-3" />
            Tour #4 ({userTour?.date || '15 Nov'})
          </span>
        </div>

        {/* Card 4: Estimated Dividends */}
        <div
          onClick={() => setActiveTab('banque')}
          className="cursor-pointer group p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/40 transition shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold uppercase">Dividendes Est.</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-purple-300 font-mono">
            {treasury.userDividendsEstimated.toLocaleString()} F
          </div>
          <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
            Reversés en fin de cycle
          </span>
        </div>
      </div>

      {/* Two Column Section: Next in Rotation & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Next in Rotation */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" />
              Ordre de Passage & Bénéficiaires
            </h4>
            <button
              type="button"
              onClick={() => setActiveTab('tontines')}
              className="text-xs text-emerald-400 hover:underline flex items-center gap-1"
            >
              Voir calendrier <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {mainTontine.tours.slice(1, 5).map((tour) => {
              const isCurrent = tour.status === 'en_cours';
              const isMe = tour.memberId === user.id;

              return (
                <div
                  key={tour.tourNumber}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition ${
                    isCurrent
                      ? 'bg-emerald-950/30 border-emerald-500/40'
                      : isMe
                      ? 'bg-blue-950/20 border-blue-500/40'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={tour.memberAvatar}
                      alt={tour.memberName}
                      className="w-9 h-9 rounded-xl object-cover border border-slate-700"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white">
                          Tour #{tour.tourNumber} : {tour.memberName}
                        </span>
                        {isMe && (
                          <span className="text-[9px] bg-blue-500/20 text-blue-300 px-1 py-0.2 rounded font-semibold">
                            VOUS
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 block">{tour.date}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold font-mono text-emerald-400">
                      {tour.amount.toLocaleString()} F
                    </span>
                    <span
                      className={`text-[9px] block font-semibold ${
                        tour.status === 'percu'
                          ? 'text-slate-500'
                          : tour.status === 'en_cours'
                          ? 'text-amber-400'
                          : 'text-blue-400'
                      }`}
                    >
                      {tour.status === 'percu'
                        ? 'Perçu'
                        : tour.status === 'en_cours'
                        ? 'En cours'
                        : 'À venir'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity / Proofs History */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              Activités Récentes & Preuves
            </h4>
            <span className="text-xs text-slate-400 font-mono">Mobile Money</span>
          </div>

          <div className="space-y-2.5">
            {paymentProofs.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 bg-slate-950/40 rounded-2xl border border-dashed border-slate-800">
                Aucune preuve de paiement récente enregistrée. Les transactions Mobile Money validées s'afficheront ici.
              </div>
            ) : (
              paymentProofs.map((proof) => (
                <div
                  key={proof.id}
                  className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{proof.memberName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">({proof.operator})</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                      Réf : {proof.transactionId} &bull; {proof.timestamp}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-emerald-400 font-mono block">
                      +{proof.amount.toLocaleString()} F
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold border ${
                        proof.status === 'en_attente'
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                          : proof.status === 'validee'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-red-500/10 border-red-500/30 text-red-300'
                      }`}
                    >
                      {proof.status === 'en_attente'
                        ? 'Vérification en cours'
                        : proof.status === 'validee'
                        ? 'Validée'
                        : 'Rejetée'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
