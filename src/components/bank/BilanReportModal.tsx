import React from 'react';
import {
  X,
  Printer,
  Download,
  FileCheck,
  ShieldCheck,
  Building,
  TrendingUp,
  Award,
  Calendar,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';

interface BilanReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BilanReportModal: React.FC<BilanReportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { treasury, user, loans, tontines } = useTontine();

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const activeLoans = loans.filter((l) => l.status === 'approuve_actif');
  const mainTontine = tontines[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-6">
        {/* Modal Controls (Not printed) */}
        <div className="no-print p-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-white text-sm">
              Bilan Financier & Rapport d'Exercice 2026
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition shadow"
            >
              <Printer className="w-4 h-4 text-slate-950" />
              Imprimer / Sauvegarder en PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Official Document Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto bg-slate-950 text-slate-100 print:bg-white print:text-black">
          {/* Header of official document */}
          <div className="border-b-2 border-emerald-500/50 pb-5 text-center relative">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Building className="w-6 h-6 text-emerald-400 print:text-black" />
              <h2 className="text-xl font-extrabold uppercase tracking-wide text-white print:text-black">
                TontinePro &bull; Caisse de Solidarité & Prêts
              </h2>
            </div>
            <p className="text-xs text-slate-400 print:text-slate-600 font-medium">
              Association d'Épargne et de Crédit Communautaire &bull; Enregistrement N° 2026/TONT/CM
            </p>
            <p className="text-xs font-semibold text-emerald-400 print:text-emerald-800 mt-1">
              BILAN COMPTABLE & ÉTAT DE LA TRÉSORERIE — EXERCICE 2026
            </p>
            <span className="absolute top-0 right-0 text-[10px] font-mono text-slate-500 print:text-slate-500">
              Certifié le {new Date().toLocaleDateString('fr-FR')}
            </span>
          </div>

          {/* Key Treasury Figures Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 print:border-slate-300 print:bg-slate-50">
              <span className="text-[11px] text-slate-400 print:text-slate-600 uppercase font-semibold">
                Fonds en Caisse
              </span>
              <p className="text-lg font-extrabold text-emerald-400 print:text-emerald-700 mt-1">
                {treasury.totalTreasuryFunds.toLocaleString()} F
              </p>
              <span className="text-[10px] text-slate-500">Liquidités disponibles</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 print:border-slate-300 print:bg-slate-50">
              <span className="text-[11px] text-slate-400 print:text-slate-600 uppercase font-semibold">
                Intérêts Cumulés
              </span>
              <p className="text-lg font-extrabold text-amber-400 print:text-amber-700 mt-1">
                {treasury.accumulatedInterests.toLocaleString()} F
              </p>
              <span className="text-[10px] text-slate-500">Générés par les prêts</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 print:border-slate-300 print:bg-slate-50">
              <span className="text-[11px] text-slate-400 print:text-slate-600 uppercase font-semibold">
                Prêts en Cours
              </span>
              <p className="text-lg font-extrabold text-blue-400 print:text-blue-700 mt-1">
                {treasury.activeLoansTotal.toLocaleString()} F
              </p>
              <span className="text-[10px] text-slate-500">{activeLoans.length} prêts actifs</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 print:border-slate-300 print:bg-slate-50">
              <span className="text-[11px] text-slate-400 print:text-slate-600 uppercase font-semibold">
                Caisse Secours
              </span>
              <p className="text-lg font-extrabold text-purple-400 print:text-purple-700 mt-1">
                {treasury.emergencyReserveFund.toLocaleString()} F
              </p>
              <span className="text-[10px] text-slate-500">Fonds d'urgence</span>
            </div>
          </div>

          {/* Member's individual dividend share */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/30 print:border-emerald-700 print:bg-emerald-50">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider font-bold text-emerald-400 print:text-emerald-900">
                  Quote-Part Individuelle & Dividendes Estimés
                </span>
                <p className="text-xs text-slate-300 print:text-slate-700 mt-0.5">
                  Membre titulaire : <strong className="text-white print:text-black">{user.name}</strong> (2 parts détenues / 12 parts totales = {treasury.userTreasurySharePercent}%)
                </p>
              </div>
              <div className="text-right">
                <span className="text-xl font-extrabold text-emerald-400 print:text-emerald-800">
                  {treasury.userDividendsEstimated.toLocaleString()} FCFA
                </span>
                <span className="text-[10px] text-slate-400 print:text-slate-600 block">
                  Dividendes reversés en fin de cycle
                </span>
              </div>
            </div>
          </div>

          {/* Breakdown of Active Loans */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 print:text-black mb-2 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-400 print:text-black" />
              État des Prêts Octroyés par la Caisse
            </h4>
            <div className="border border-slate-800 print:border-slate-300 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-900 print:bg-slate-100 text-slate-400 print:text-slate-700 font-semibold border-b border-slate-800 print:border-slate-300">
                  <tr>
                    <th className="p-2.5">Réf</th>
                    <th className="p-2.5">Emprunteur</th>
                    <th className="p-2.5">Garant</th>
                    <th className="p-2.5 text-right">Capital</th>
                    <th className="p-2.5 text-right">Intérêts (5%)</th>
                    <th className="p-2.5 text-right">Remboursé</th>
                    <th className="p-2.5 text-center">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 print:divide-slate-200">
                  {loans.map((loan) => (
                    <tr key={loan.id} className="hover:bg-slate-900/40 print:hover:bg-transparent">
                      <td className="p-2.5 font-mono text-[11px] text-slate-400 print:text-slate-600">
                        {loan.reference}
                      </td>
                      <td className="p-2.5 font-medium text-white print:text-black">
                        {loan.borrowerName}
                        {loan.borrowerType === 'externe' && (
                          <span className="ml-1 text-[9px] bg-blue-500/20 text-blue-300 print:text-blue-800 px-1 py-0.2 rounded font-normal">
                            Externe
                          </span>
                        )}
                      </td>
                      <td className="p-2.5 text-slate-400 print:text-slate-600">
                        {loan.guarantorName || '— (Interne)'}
                      </td>
                      <td className="p-2.5 text-right font-mono font-semibold">
                        {loan.amount.toLocaleString()} F
                      </td>
                      <td className="p-2.5 text-right font-mono text-amber-400 print:text-amber-800">
                        +{loan.totalInterest.toLocaleString()} F
                      </td>
                      <td className="p-2.5 text-right font-mono text-emerald-400 print:text-emerald-800">
                        {loan.amountRepaid.toLocaleString()} F
                      </td>
                      <td className="p-2.5 text-center">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                            loan.status === 'approuve_actif'
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 print:text-emerald-800'
                              : loan.status === 'en_attente_garant'
                              ? 'bg-blue-500/10 border-blue-500/30 text-blue-300 print:text-blue-800'
                              : loan.status === 'rejete'
                              ? 'bg-red-500/10 border-red-500/30 text-red-300 print:text-red-800'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {loan.status === 'approuve_actif'
                            ? 'Actif'
                            : loan.status === 'en_attente_garant'
                            ? 'Attente Garant'
                            : loan.status === 'rejete'
                            ? 'Rejeté (48h)'
                            : loan.status === 'donnees_purgees'
                            ? 'Purgé (RGPD)'
                            : loan.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Certification Seals & Signature */}
          <div className="pt-4 border-t border-slate-800 print:border-slate-300 flex items-center justify-between text-xs text-slate-400 print:text-slate-600">
            <div>
              <p className="font-semibold text-slate-300 print:text-black">Cachet de la Trésorerie :</p>
              <div className="mt-2 w-32 h-16 border-2 border-emerald-500/40 rounded-xl flex flex-col items-center justify-center p-1 text-[10px] text-emerald-400 print:text-emerald-800 font-mono rotate-[-3deg]">
                <ShieldCheck className="w-4 h-4 mb-0.5" />
                <span>TONTINEPRO VISA</span>
                <span className="text-[8px]">REF: CM-2026-CERT</span>
              </div>
            </div>

            <div className="text-right">
              <p className="font-semibold text-slate-300 print:text-black">Le Président & Le Trésorier :</p>
              <div className="mt-2 text-[11px] font-mono italic text-slate-400 print:text-slate-700">
                Signé électroniquement avec horodatage
                <br />
                Token: TX-CERT-98421-BILAN
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
