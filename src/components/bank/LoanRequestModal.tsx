import React, { useState, useMemo } from 'react';
import {
  X,
  Landmark,
  Calculator,
  Calendar,
  FileCheck2,
  ShieldCheck,
  CheckCircle2,
  Info,
  Layers,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { SignaturePad } from '../common/SignaturePad';
import { AmortizationScheduleItem } from '../../types';

interface LoanRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoanRequestModal: React.FC<LoanRequestModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { user, requestMemberLoan, treasury } = useTontine();

  const [amount, setAmount] = useState<number>(200000);
  const [purpose, setPurpose] = useState<string>('Commerce & Achat de marchandises');
  const [repaymentMode, setRepaymentMode] = useState<'in_fine' | 'echelonne'>('echelonne');
  const [installmentsCount, setInstallmentsCount] = useState<number>(3);
  const [frequency, setFrequency] = useState<'Hebdomadaire' | 'Bimensuelle' | 'Mensuelle'>('Mensuelle');
  const [durationMonths, setDurationMonths] = useState<number>(3);

  const [signatureData, setSignatureData] = useState<{ url: string; hash: string }>({
    url: '',
    hash: '',
  });
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState<boolean>(false);

  // Interest rate: 5% per month
  const monthlyRate = 0.05;

  // Dynamic amortization calculation
  const { schedule, totalInterest, totalAmountDue } = useMemo(() => {
    const items: AmortizationScheduleItem[] = [];
    const effMonths = repaymentMode === 'in_fine' ? durationMonths : installmentsCount;
    const computedTotalInterest = amount * monthlyRate * effMonths;
    const computedTotalDue = amount + computedTotalInterest;

    if (repaymentMode === 'in_fine') {
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + durationMonths);

      items.push({
        installmentNumber: 1,
        dueDate: dueDate.toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        principalAmount: amount,
        interestAmount: computedTotalInterest,
        totalDue: computedTotalDue,
        remainingBalance: 0,
        isPaid: false,
      });
    } else {
      // Echelonne: split principal evenly
      const principalPerInstallment = Math.round(amount / installmentsCount);
      const interestPerInstallment = Math.round(computedTotalInterest / installmentsCount);
      let runningRemaining = computedTotalDue;

      for (let i = 1; i <= installmentsCount; i++) {
        const itemDue =
          i === installmentsCount
            ? amount - principalPerInstallment * (installmentsCount - 1)
            : principalPerInstallment;
        const itemInterest =
          i === installmentsCount
            ? computedTotalInterest - interestPerInstallment * (installmentsCount - 1)
            : interestPerInstallment;
        const itemTotal = itemDue + itemInterest;
        runningRemaining = Math.max(0, runningRemaining - itemTotal);

        const d = new Date();
        if (frequency === 'Hebdomadaire') {
          d.setDate(d.getDate() + i * 7);
        } else if (frequency === 'Bimensuelle') {
          d.setDate(d.getDate() + i * 15);
        } else {
          d.setMonth(d.getMonth() + i);
        }

        items.push({
          installmentNumber: i,
          dueDate: d.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
          principalAmount: itemDue,
          interestAmount: itemInterest,
          totalDue: itemTotal,
          remainingBalance: runningRemaining,
          isPaid: false,
        });
      }
    }

    return {
      schedule: items,
      totalInterest: computedTotalInterest,
      totalAmountDue: computedTotalDue,
    };
  }, [amount, repaymentMode, installmentsCount, durationMonths, frequency]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!signatureData.url) {
      alert('Veuillez apposer votre signature électronique sur le pavé avant de soumettre.');
      return;
    }

    if (!hasAcceptedTerms) {
      alert('Veuillez cocher votre acceptation des engagements juridiques et de solidarité.');
      return;
    }

    const dueDate = schedule[schedule.length - 1]?.dueDate || '30 Jours';

    requestMemberLoan({
      borrowerType: 'membre',
      borrowerName: user.name,
      borrowerPhone: user.phone,
      borrowerCni: user.cniNumber,
      amount,
      purpose,
      interestRateMonthly: 5,
      durationMonths: repaymentMode === 'in_fine' ? durationMonths : installmentsCount,
      repaymentMode,
      installmentsCount: repaymentMode === 'in_fine' ? 1 : installmentsCount,
      installmentFrequency: frequency,
      requestDate: new Date().toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      dueDate,
      totalInterest,
      totalAmountDue,
      borrowerSignature: signatureData.url,
      borrowerSignatureTimestamp: `${new Date().toLocaleString('fr-FR')} (${signatureData.hash})`,
      schedule,
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Demande de Prêt Membre</h3>
              <p className="text-xs text-slate-400">
                Calculateur d'échéances en temps réel (Taux solidaire de 5% / mois)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Amount selection */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Montant Sollicité (FCFA)
              </label>
              <span className="text-base font-extrabold text-emerald-400 font-mono">
                {amount.toLocaleString()} FCFA
              </span>
            </div>
            <input
              type="range"
              min={50000}
              max={1000000}
              step={25000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
              <span>50 000 F</span>
              <span>250 000 F</span>
              <span>500 000 F</span>
              <span>750 000 F</span>
              <span>1 000 000 F</span>
            </div>
          </div>

          {/* Purpose & Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Motif du prêt
              </label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Commerce & Achat de marchandises">Commerce & Approvisionnement</option>
                <option value="Santé & Urgence Familiale">Santé / Urgence Médicale</option>
                <option value="Agriculture & Élevage">Agriculture & Élevage</option>
                <option value="Scolarité & Frais d'études">Scolarité & Études</option>
                <option value="Équipement Professionnel">Équipement Professionnel</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Mode de Remboursement
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setRepaymentMode('in_fine')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-medium border text-center transition ${
                    repaymentMode === 'in_fine'
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-bold'
                      : 'border-slate-800 bg-slate-950 text-slate-400'
                  }`}
                >
                  En 1 fois (In fine)
                </button>
                <button
                  type="button"
                  onClick={() => setRepaymentMode('echelonne')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-medium border text-center transition ${
                    repaymentMode === 'echelonne'
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-bold'
                      : 'border-slate-800 bg-slate-950 text-slate-400'
                  }`}
                >
                  Échelonné
                </button>
              </div>
            </div>
          </div>

          {/* Installment configuration if echelonne */}
          {repaymentMode === 'echelonne' ? (
            <div className="grid grid-cols-2 gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Nombre de tranches</label>
                <select
                  value={installmentsCount}
                  onChange={(e) => setInstallmentsCount(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value={2}>2 Tranches</option>
                  <option value={3}>3 Tranches</option>
                  <option value={4}>4 Tranches</option>
                  <option value={6}>6 Tranches</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Périodicité</label>
                <select
                  value={frequency}
                  onChange={(e) =>
                    setFrequency(e.target.value as 'Hebdomadaire' | 'Bimensuelle' | 'Mensuelle')
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="Mensuelle">Mensuelle (30 jours)</option>
                  <option value="Bimensuelle">Bimensuelle (15 jours)</option>
                  <option value="Hebdomadaire">Hebdomadaire (7 jours)</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <label className="text-[11px] text-slate-400 block mb-1">Durée avant remboursement total</label>
              <select
                value={durationMonths}
                onChange={(e) => setDurationMonths(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value={1}>1 Mois (30 jours)</option>
                <option value={2}>2 Mois (60 jours)</option>
                <option value={3}>3 Mois (90 jours)</option>
              </select>
            </div>
          )}

          {/* DYNAMIC AMORTIZATION TABLE */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-emerald-400" />
                Tableau d'Amortissement Dynamique
              </span>
              <div className="text-right text-xs">
                <span className="text-slate-400">Total à rembourser : </span>
                <span className="font-bold text-emerald-400 font-mono">
                  {totalAmountDue.toLocaleString()} FCFA
                </span>
                <span className="text-[10px] text-amber-400 ml-1">
                  (dont {totalInterest.toLocaleString()} F d'intérêts)
                </span>
              </div>
            </div>

            <div className="border border-slate-800 rounded-2xl overflow-hidden text-xs bg-slate-950">
              <table className="w-full text-left">
                <thead className="bg-slate-900/80 text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-2 text-center">N°</th>
                    <th className="p-2">Échéance</th>
                    <th className="p-2 text-right">Part Capital</th>
                    <th className="p-2 text-right">Intérêts (5%)</th>
                    <th className="p-2 text-right">Montant Tranche</th>
                    <th className="p-2 text-right">Solde Restant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {schedule.map((item) => (
                    <tr key={item.installmentNumber} className="hover:bg-slate-900/40">
                      <td className="p-2 text-center text-slate-400">
                        #{item.installmentNumber}
                      </td>
                      <td className="p-2 text-slate-300 font-sans">{item.dueDate}</td>
                      <td className="p-2 text-right text-slate-300">
                        {item.principalAmount.toLocaleString()} F
                      </td>
                      <td className="p-2 text-right text-amber-400">
                        +{item.interestAmount.toLocaleString()} F
                      </td>
                      <td className="p-2 text-right font-bold text-emerald-400">
                        {item.totalDue.toLocaleString()} F
                      </td>
                      <td className="p-2 text-right text-slate-400">
                        {item.remainingBalance.toLocaleString()} F
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* SIGNATURE PAD INTEGRATION */}
          <div>
            <SignaturePad
              signeeName={user.name}
              title="Signature Électronique de l'Emprunteur"
              onSave={(url, hash) => setSignatureData({ url, hash })}
            />
          </div>

          {/* Legal Terms Checkbox */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-2.5">
            <input
              type="checkbox"
              id="accept-terms-loan"
              checked={hasAcceptedTerms}
              onChange={(e) => setHasAcceptedTerms(e.target.checked)}
              className="mt-1 accent-emerald-500 rounded cursor-pointer"
            />
            <label htmlFor="accept-terms-loan" className="text-xs text-slate-300 cursor-pointer">
              Je certifie l'exactitude des informations fournies et m'engage formellement au respect des
              échéances selon le tableau d'amortissement ci-dessus. Tout retard fait l'objet de pénalités
              conformément au règlement de la tontine.
            </label>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition"
          >
            <ShieldCheck className="w-4 h-4 text-slate-950" />
            Transmettre la Demande de Prêt à la Caisse
          </button>
        </form>
      </div>
    </div>
  );
};
