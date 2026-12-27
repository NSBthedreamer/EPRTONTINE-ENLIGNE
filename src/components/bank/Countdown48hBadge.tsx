import React, { useState, useEffect } from 'react';
import { Timer, AlertTriangle, Trash2, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface Countdown48hBadgeProps {
  purgeDeadline?: string;
  isPurged?: boolean;
  loanId: string;
  onPurgeNow: (loanId: string) => void;
  compact?: boolean;
}

export const Countdown48hBadge: React.FC<Countdown48hBadgeProps> = ({
  purgeDeadline,
  isPurged,
  loanId,
  onPurgeNow,
  compact = false,
}) => {
  const [timeLeft, setTimeLeft] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
    totalMs: number;
  }>({ hours: 0, minutes: 0, seconds: 0, totalMs: 0 });

  useEffect(() => {
    if (!purgeDeadline || isPurged) return;

    const calculateTime = () => {
      const target = new Date(purgeDeadline).getTime();
      const now = Date.now();
      const diff = Math.max(0, target - now);

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ hours, minutes, seconds, totalMs: diff });

      if (diff <= 0 && !isPurged) {
        onPurgeNow(loanId);
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [purgeDeadline, isPurged, loanId, onPurgeNow]);

  if (isPurged) {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        <span className="font-medium">Données purgées définitivement (RGPD)</span>
      </div>
    );
  }

  if (!purgeDeadline) return null;

  const pad = (n: number) => String(n).padStart(2, '0');

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-950/60 border border-red-800/80 text-red-300 text-xs">
        <Timer className="w-3.5 h-3.5 text-red-400 animate-pulse" />
        <span className="font-mono font-semibold">
          Purge dans {pad(timeLeft.hours)}h {pad(timeLeft.minutes)}m {pad(timeLeft.seconds)}s
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-red-500/40 bg-gradient-to-r from-red-950/70 to-slate-900 p-3.5 shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="p-2 rounded-lg bg-red-900/50 border border-red-700/50 text-red-300 mt-0.5">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">
                Compte à Rebours 48h (Dossier Rejeté)
              </span>
              <span className="text-[10px] bg-red-900/80 text-red-200 px-1.5 py-0.5 rounded font-mono">
                Règle Métier Actrice
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              Conformément à la politique de confidentialité de la tontine, toutes les pièces sensibles
              (pièce d'identité CNI, signature, coordonnées) seront irréversiblement détruites.
            </p>
          </div>
        </div>

        {/* Big countdown display */}
        <div className="text-right shrink-0">
          <div className="flex items-center justify-end gap-1 font-mono text-base font-bold text-red-300 bg-red-950/80 px-3 py-1.5 rounded-lg border border-red-800">
            <Timer className="w-4 h-4 text-red-400 animate-pulse" />
            <span>
              {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
            </span>
          </div>
          <span className="text-[10px] text-slate-400 block mt-1">Avant suppression finale</span>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-red-900/40 flex items-center justify-between text-xs">
        <span className="text-slate-400 text-[11px] flex items-center gap-1">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          Purge planifiée le {new Date(purgeDeadline).toLocaleString('fr-FR')}
        </span>

        <button
          type="button"
          onClick={() => onPurgeNow(loanId)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-600/80 hover:bg-red-600 text-white font-medium text-xs transition shadow"
          title="Avancer le temps de 48h et exécuter la purge immédiate"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Simuler +48h (Purger maintenant)
        </button>
      </div>
    </div>
  );
};
