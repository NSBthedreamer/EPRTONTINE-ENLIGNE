import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  FileCheck,
  Smartphone,
  Eye,
  AlertCircle,
  Search,
  Filter,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';

interface AdminValidationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminValidationModal: React.FC<AdminValidationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { paymentProofs, approvePaymentProof, rejectPaymentProof } = useTontine();
  const [filter, setFilter] = useState<'all' | 'en_attente' | 'validee' | 'rejetee'>('en_attente');
  const [rejectModalProofId, setRejectModalProofId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('Paiement non identifié sur le relevé bancaire / Mobile Money');

  if (!isOpen) return null;

  const filteredProofs = paymentProofs.filter((p) => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  const pendingCount = paymentProofs.filter((p) => p.status === 'en_attente').length;

  const handleConfirmReject = () => {
    if (rejectModalProofId) {
      rejectPaymentProof(rejectModalProofId, rejectReason);
      setRejectModalProofId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">File de Validation Trésorerie</h3>
                {pendingCount > 0 && (
                  <span className="text-[10px] bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold px-2 py-0.5 rounded-full">
                    {pendingCount} en attente
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Vérification des preuves de paiement & SMS Mobile Money reçus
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

        {/* Filter Bar */}
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-950/40 flex items-center gap-2">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filtrer :
          </span>
          <div className="flex gap-1.5">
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
                onClick={() => setFilter(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                  filter === tab.id
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* List of proofs */}
        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
          {filteredProofs.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <CheckCircle2 className="w-10 h-10 text-emerald-500/40 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-300">Aucune preuve dans cette file</p>
              <p className="text-xs text-slate-500 mt-0.5">Toutes les cotisations sont à jour.</p>
            </div>
          ) : (
            filteredProofs.map((proof) => (
              <div
                key={proof.id}
                className="bg-slate-950 border border-slate-800 rounded-2xl p-4 transition hover:border-slate-700 space-y-3"
              >
                {/* Proof top info */}
                <div className="flex items-start justify-between gap-3">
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
                          ? 'En attente'
                          : proof.status === 'validee'
                          ? 'Validée'
                          : 'Rejetée'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {proof.tontineName} &bull; {proof.sharesCovered} part{proof.sharesCovered > 1 ? 's' : ''} &bull; {proof.timestamp}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-extrabold text-emerald-400">
                      {proof.amount.toLocaleString()} FCFA
                    </span>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      via {proof.operator}
                    </span>
                  </div>
                </div>

                {/* Transaction details & SMS box */}
                <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400 font-medium">Référence transaction :</span>
                    <span className="font-mono text-emerald-300 font-bold select-all">
                      {proof.transactionId}
                    </span>
                  </div>

                  {proof.smsContent && (
                    <div className="pt-2 border-t border-slate-800">
                      <span className="text-[10px] text-slate-400 font-semibold block mb-0.5 uppercase tracking-wider">
                        Contenu du SMS opérateur :
                      </span>
                      <p className="font-mono text-slate-300 text-[11px] bg-slate-950 p-2 rounded-lg border border-slate-800/80 break-words">
                        "{proof.smsContent}"
                      </p>
                    </div>
                  )}

                  {proof.screenshotUrl && (
                    <div className="pt-2 border-t border-slate-800 flex items-center gap-2">
                      <img
                        src={proof.screenshotUrl}
                        alt="Capture preuve"
                        className="w-16 h-12 object-cover rounded-lg border border-slate-700"
                      />
                      <span className="text-[11px] text-slate-400">Capture d'écran fournie par le membre</span>
                    </div>
                  )}

                  {proof.adminNotes && (
                    <div className="text-[11px] text-red-300 bg-red-950/40 p-2 rounded-lg border border-red-900/40">
                      Motif du rejet : {proof.adminNotes}
                    </div>
                  )}
                </div>

                {/* Actions if pending */}
                {proof.status === 'en_attente' && (
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setRejectModalProofId(proof.id)}
                      className="px-3 py-1.5 rounded-xl border border-red-800/70 text-red-400 hover:bg-red-950/50 text-xs font-semibold flex items-center gap-1.5 transition"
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
            ))
          )}
        </div>

        {/* Modal for Reject Reason */}
        {rejectModalProofId && (
          <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-sm p-6 flex flex-col justify-center items-center">
            <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400" />
                Motif du rejet de la cotisation
              </h4>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectModalProofId(null)}
                  className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReject}
                  className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs"
                >
                  Confirmer le rejet
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
