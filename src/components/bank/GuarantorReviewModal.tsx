import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  AlertTriangle,
  UserCheck,
  FileCheck2,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  IdCard,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { SignaturePad } from '../common/SignaturePad';
import { LoanItem } from '../../types';

interface GuarantorReviewModalProps {
  loan: LoanItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const GuarantorReviewModal: React.FC<GuarantorReviewModalProps> = ({
  loan,
  isOpen,
  onClose,
}) => {
  const { user, signLoanAsGuarantor, rejectLoan } = useTontine();

  const [guarantorSignatureData, setGuarantorSignatureData] = useState<{
    url: string;
    hash: string;
  }>({ url: '', hash: '' });
  const [pledgeChecked, setPledgeChecked] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState('Capacité de remboursement jugée insuffisante pour engager ma caution');

  if (!isOpen || !loan) return null;

  const handleSign = () => {
    if (!guarantorSignatureData.url) {
      alert('Veuillez apposer votre signature de garant sur le pavé.');
      return;
    }
    if (!pledgeChecked) {
      alert("Veuillez cocher la mention d'engagement de caution solidaire.");
      return;
    }

    signLoanAsGuarantor(loan.id, guarantorSignatureData.url);
    onClose();
  };

  const handleReject = () => {
    rejectLoan(loan.id, rejectReason);
    setIsRejecting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Engagement de Caution Solidaire</h3>
                <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full font-bold">
                  {loan.reference}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Co-signature requise par le membre garant ({user.name})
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

        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Borrower Profile Card */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] text-blue-400 uppercase font-bold tracking-wider">
                  Demandeur Externe Sous Votre Caution
                </span>
                <h4 className="text-base font-bold text-white mt-0.5">{loan.borrowerName}</h4>
                <p className="text-xs text-slate-400">{loan.borrowerProfession || 'Profession non spécifiée'}</p>
              </div>

              <div className="text-right">
                <span className="text-base font-extrabold text-emerald-400 font-mono">
                  {loan.amount.toLocaleString()} FCFA
                </span>
                <span className="text-[10px] text-slate-500 block font-mono">
                  Durée: {loan.durationMonths} mois &bull; Taux: 5%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800/80">
              <div>
                <span className="text-slate-400 text-[11px] block">Pièce d'Identité CNI :</span>
                <span className="font-mono text-slate-200">{loan.borrowerCni || 'Non renseigné'}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Contact Téléphone :</span>
                <span className="font-mono text-slate-200">{loan.borrowerPhone}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 text-[11px] block">Objet du prêt :</span>
                <span className="text-slate-200">{loan.purpose}</span>
              </div>
            </div>

            {/* Borrower's signature preview */}
            {loan.borrowerSignature && (
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                    Signature du demandeur externe :
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {loan.borrowerSignatureTimestamp || 'Horodatée'}
                  </span>
                </div>
                <div className="bg-white/90 p-1 rounded-lg border border-slate-700">
                  <img
                    src={loan.borrowerSignature}
                    alt="Signature Emprunteur"
                    className="h-8 max-w-[120px] object-contain"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Legal Caution Engagement Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-950/40 via-slate-900 to-slate-950 border border-purple-500/30 space-y-2.5">
            <h5 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Acte d'Engagement de Caution Personnelle & Solidaire
            </h5>
            <p className="text-xs text-slate-300 leading-relaxed">
              En signant ce dossier, vous vous engagez expressément envers la tontine à vous substituer à{' '}
              <strong>{loan.borrowerName}</strong> en cas de défaut de paiement à l'une quelconque des
              échéances. En cas d'impayé, les sommes dues seront prélevées en priorité sur votre quote-part
              ou votre prochain tour de ramassage.
            </p>

            <div className="flex items-start gap-2.5 pt-2 border-t border-purple-900/40">
              <input
                type="checkbox"
                id="guarantor-pledge"
                checked={pledgeChecked}
                onChange={(e) => setPledgeChecked(e.target.checked)}
                className="mt-0.5 accent-purple-500 rounded cursor-pointer"
              />
              <label htmlFor="guarantor-pledge" className="text-xs text-purple-200 cursor-pointer font-medium">
                Je reconnais la solvabilité de l'emprunteur et j'appose ma caution solidaire en toute connaissance de cause.
              </label>
            </div>
          </div>

          {/* Guarantor Signature Pad */}
          <div>
            <SignaturePad
              signeeName={`${user.name} (Garant Membre)`}
              title="Signature Électronique du Membre Garant"
              onSave={(url, hash) => setGuarantorSignatureData({ url, hash })}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsRejecting(true)}
              className="px-4 py-2.5 rounded-xl border border-red-800/80 text-red-400 hover:bg-red-950/50 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <XCircle className="w-4 h-4" />
              Rejeter la demande de caution
            </button>

            <button
              type="button"
              onClick={handleSign}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-purple-950/50 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              Co-Signer & Transmettre à l'Admin
            </button>
          </div>
        </div>

        {/* Modal Reject Confirmation with 48h notice */}
        {isRejecting && (
          <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-sm p-6 flex flex-col justify-center items-center">
            <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2 text-red-400">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                Refus de Caution Solidaire
              </h4>
              <p className="text-xs text-slate-300">
                Si vous refusez cette caution, le dossier externe passera en statut <strong>Rejeté</strong> et un{' '}
                <strong className="text-red-400">compte à rebours de sécurité de 48 heures</strong> sera déclenché
                pour la suppression irréversible des données sensibles.
              </p>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Motif du refus..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRejecting(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs"
                >
                  Confirmer le rejet & Déclencher 48h
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
