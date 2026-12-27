import React, { useState } from 'react';
import {
  X,
  Bell,
  CheckCheck,
  ShieldAlert,
  Coins,
  Landmark,
  ShieldCheck,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    setIsGuarantorReviewOpen,
    setSelectedLoanForGuarantor,
    loans,
    setIsAdminValidationOpen,
    setIsUssdPaymentOpen,
    setActiveTab,
    setCurrentRole,
  } = useTontine();

  const [activeFilter, setActiveFilter] = useState<'all' | 'garantie' | 'cotisation' | 'pret' | 'purge'>('all');

  if (!isOpen) return null;

  const filteredNotifs = notifications.filter((n) => {
    if (activeFilter === 'all') return true;
    return n.type === activeFilter;
  });

  const handleActionClick = (notif: typeof notifications[0]) => {
    markNotificationAsRead(notif.id);
    onClose();

    if (notif.actionType === 'view_guarantor') {
      const loan = loans.find((l) => l.id === notif.actionTargetId) || loans.find((l) => l.status === 'en_attente_garant');
      if (loan) {
        setSelectedLoanForGuarantor(loan);
        setIsGuarantorReviewOpen(true);
      }
    } else if (notif.actionType === 'view_admin_queue') {
      setCurrentRole('admin');
      setActiveTab('admin');
    } else if (notif.actionType === 'view_tontine') {
      setActiveTab('tontines');
    } else if (notif.actionType === 'view_loan') {
      setActiveTab('banque');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-emerald-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Notifications & Alertes</h3>
              <p className="text-xs text-slate-400">
                Suivi des garanties, cotisations & purges
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={markAllNotificationsAsRead}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1"
              title="Tout marquer comme lu"
            >
              <CheckCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Tout lire</span>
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

        {/* Filter chips */}
        <div className="p-3 border-b border-slate-800 bg-slate-950/40 flex items-center gap-1.5 overflow-x-auto text-xs">
          {(
            [
              { id: 'all', label: 'Toutes' },
              { id: 'garantie', label: 'Garanties' },
              { id: 'cotisation', label: 'Cotisations' },
              { id: 'pret', label: 'Prêts' },
              { id: 'purge', label: 'Sécurité (48h)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                activeFilter === tab.id
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="flex-1 p-4 space-y-3 overflow-y-auto">
          {filteredNotifs.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Sparkles className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-xs">Aucune notification dans cette catégorie</p>
            </div>
          ) : (
            filteredNotifs.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 rounded-2xl border transition ${
                  !n.read
                    ? 'bg-slate-950 border-emerald-500/40 shadow-sm'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                      n.type === 'garantie'
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                        : n.type === 'cotisation'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : n.type === 'purge'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    }`}
                  >
                    {n.type === 'garantie' && <ShieldCheck className="w-4 h-4" />}
                    {n.type === 'cotisation' && <Coins className="w-4 h-4" />}
                    {n.type === 'pret' && <Landmark className="w-4 h-4" />}
                    {n.type === 'purge' && <ShieldAlert className="w-4 h-4" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-white truncate">{n.title}</h4>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-snug">{n.message}</p>
                    <span className="text-[10px] text-slate-500 font-mono mt-1 block">
                      {n.timestamp}
                    </span>

                    {/* Action button if defined */}
                    {n.actionType && (
                      <button
                        type="button"
                        onClick={() => handleActionClick(n)}
                        className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30 transition"
                      >
                        {n.actionType === 'view_guarantor' && 'Examiner & Co-signer'}
                        {n.actionType === 'view_admin_queue' && 'Vérifier la preuve'}
                        {n.actionType === 'view_tontine' && 'Voir la séance'}
                        {n.actionType === 'view_loan' && 'Consulter le prêt'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
