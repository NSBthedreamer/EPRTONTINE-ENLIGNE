import React, { useState } from 'react';
import {
  Users,
  Coins,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Sparkles,
  PieChart,
  UserCheck,
  FileCheck2,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { TontineGroup } from '../../types';

export const TontinesScreen: React.FC = () => {
  const {
    tontines,
    user,
    setIsUssdPaymentOpen,
    setSelectedTontineForPayment,
    setIsAdminValidationOpen,
    paymentProofs,
    setActiveTab,
    setCurrentRole,
  } = useTontine();

  const [selectedTontineId, setSelectedTontineId] = useState<string>(tontines[0].id);

  const currentTontine = tontines.find((t) => t.id === selectedTontineId) || tontines[0];
  const pendingProofsCount = paymentProofs.filter((p) => p.status === 'en_attente').length;

  const handlePayClick = (tontine: TontineGroup) => {
    setSelectedTontineForPayment(tontine);
    setIsUssdPaymentOpen(true);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Top Banner with Tontine Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-400" />
            Mes Tontines & Roulement
          </h2>
          <p className="text-xs text-slate-400">
            Gestion des parts multiples, calendrier de ramassage & paiements USSD
          </p>
        </div>

        {/* Quick Admin Queue Button */}
        <button
          type="button"
          onClick={() => {
            setCurrentRole('admin');
            setActiveTab('admin');
          }}
          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-2 transition"
        >
          <FileCheck2 className="w-4 h-4 text-amber-400" />
          <span>Espace Admin Trésorerie</span>
          {pendingProofsCount > 0 && (
            <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded-full font-bold">
              {pendingProofsCount}
            </span>
          )}
        </button>
      </div>

      {/* Tontine Selector Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tontines.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedTontineId(t.id)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
              selectedTontineId === t.id
                ? 'bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/40'
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <span>{t.name}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedTontineId === t.id
                  ? 'bg-slate-950/30 text-slate-950'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {t.userShares} part{t.userShares > 1 ? 's' : ''}
            </span>
          </button>
        ))}
      </div>

      {/* Selected Tontine Detailed Overview Card */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-extrabold text-white">{currentTontine.name}</h3>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold">
                {currentTontine.cycle}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">{currentTontine.description}</p>
          </div>

          <button
            type="button"
            onClick={() => handlePayClick(currentTontine)}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition transform hover:-translate-y-0.5"
          >
            <Smartphone className="w-4 h-4 fill-slate-950" />
            ⚡ Payer ma Cotisation (USSD)
          </button>
        </div>

        {/* Shares & Pot Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 uppercase font-semibold block">
              Vos Parts Détenues
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-lg font-extrabold text-emerald-400 font-mono">
                {currentTontine.userShares} parts
              </span>
              <span className="text-xs text-slate-500">
                / {currentTontine.totalShares} totales
              </span>
            </div>
            <span className="text-[10px] text-emerald-500 font-medium">
              Soit {((currentTontine.userShares / currentTontine.totalShares) * 100).toFixed(1)}% du tour
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 uppercase font-semibold block">
              Cotisation / Séance
            </span>
            <span className="text-lg font-extrabold text-white font-mono mt-1 block">
              {(currentTontine.shareUnitPrice * currentTontine.userShares).toLocaleString()} F
            </span>
            <span className="text-[10px] text-slate-500">
              ({currentTontine.shareUnitPrice.toLocaleString()} F &times; {currentTontine.userShares} parts)
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 uppercase font-semibold block">
              Cagnotte par Tour
            </span>
            <span className="text-lg font-extrabold text-amber-400 font-mono mt-1 block">
              {currentTontine.currentPotTotal.toLocaleString()} F
            </span>
            <span className="text-[10px] text-slate-500">Empochée à chaque séance</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 uppercase font-semibold block">
              Périodicité
            </span>
            <span className="text-lg font-extrabold text-blue-400 mt-1 block">
              {currentTontine.frequency}
            </span>
            <span className="text-[10px] text-slate-500">
              Prochaine : {currentTontine.nextSessionDate}
            </span>
          </div>
        </div>
      </div>

      {/* ROTATION CALENDAR (CALENDRIER DE ROULEMENT) */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              Calendrier de Roulement & Ordre de Passage
            </h3>
            <p className="text-xs text-slate-400">
              Suivi chronologique de la cagnotte ({currentTontine.currentPotTotal.toLocaleString()} FCFA / tour)
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {currentTontine.tours.map((tour) => {
            const isMe = tour.memberId === user.id;
            const isCurrent = tour.status === 'en_cours';

            return (
              <div
                key={tour.tourNumber}
                className={`p-4 rounded-2xl border transition-all ${
                  isCurrent
                    ? 'bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border-emerald-500/50 shadow-md ring-1 ring-emerald-500/20'
                    : isMe
                    ? 'bg-blue-950/20 border-blue-500/40'
                    : 'bg-slate-950/70 border-slate-800/80 text-slate-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="relative">
                      <img
                        src={tour.memberAvatar}
                        alt={tour.memberName}
                        className="w-11 h-11 rounded-2xl object-cover border border-slate-700"
                      />
                      <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-slate-800 border border-slate-700 text-[10px] font-mono font-bold flex items-center justify-center text-slate-200">
                        #{tour.tourNumber}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{tour.memberName}</span>
                        {isMe && (
                          <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.2 rounded-full font-bold">
                            VOTRE TOUR
                          </span>
                        )}
                        {isCurrent && (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.2 rounded-full font-bold animate-pulse">
                            TOUR EN COURS
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {tour.date}
                        </span>
                        <span>&bull;</span>
                        <span>{tour.sharesCount} part{tour.sharesCount > 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
                    <div className="text-left sm:text-right">
                      <span className="text-sm font-extrabold text-emerald-400 font-mono block">
                        {tour.amount.toLocaleString()} FCFA
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        Cagnotte empochée
                      </span>
                    </div>

                    <div>
                      {tour.status === 'percu' && (
                        <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
                          Perçu
                        </span>
                      )}
                      {tour.status === 'en_cours' && (
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold">
                            <Clock className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                            {tour.paidCount}/{tour.totalMembersCount} payés
                          </span>
                        </div>
                      )}
                      {tour.status === 'a_venir' && (
                        <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 font-medium">
                          À venir
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* If current tour, show collection progress bar */}
                {isCurrent && (
                  <div className="mt-3 pt-2.5 border-t border-slate-800/80">
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>Cotisations vérifiées de la séance :</span>
                      <span className="font-mono text-emerald-300 font-bold">
                        {((tour.paidCount / tour.totalMembersCount) * 100).toFixed(0)}% complété
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all"
                        style={{ width: `${(tour.paidCount / tour.totalMembersCount) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
