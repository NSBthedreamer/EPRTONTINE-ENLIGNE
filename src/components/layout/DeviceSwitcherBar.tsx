import React from 'react';
import { Smartphone, Tablet, Monitor, Sparkles } from 'lucide-react';
import { useDeviceView, ViewOverride } from '../../hooks/useDeviceView';

interface DeviceSwitcherBarProps {
  deviceView: ReturnType<typeof useDeviceView>;
}

export const DeviceSwitcherBar: React.FC<DeviceSwitcherBarProps> = ({ deviceView }) => {
  const { device, detectedDevice, override, setOverride } = deviceView;

  const options: { id: ViewOverride; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'auto', label: `Auto (${detectedDevice})`, icon: Sparkles },
    { id: 'mobile', label: 'Mobile', icon: Smartphone },
    { id: 'tablet', label: 'Tablette', icon: Tablet },
    { id: 'desktop', label: 'Ordinateur', icon: Monitor },
  ];

  return (
    <div className="bg-slate-900/90 border-b border-slate-800/80 px-4 py-1.5 flex items-center justify-between text-xs backdrop-blur-md">
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
          Vue d'affichage :
        </span>
        <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-xl border border-slate-800">
          {options.map((opt) => {
            const Icon = opt.icon;
            const isSelected = override === opt.id;

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setOverride(opt.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title={`Passer en affichage ${opt.label}`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="capitalize">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
        <span className="hidden md:inline">Mode actif :</span>
        <span className="px-2 py-0.5 rounded-md bg-slate-800 text-emerald-400 font-bold uppercase tracking-wider">
          {device === 'desktop' ? '💻 Ordinateur' : device === 'tablet' ? '📟 Tablette' : '📱 Mobile'}
        </span>
      </div>
    </div>
  );
};
