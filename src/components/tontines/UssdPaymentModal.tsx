import React, { useState, useEffect } from 'react';
import {
  X,
  PhoneCall,
  Copy,
  Check,
  Upload,
  FileText,
  Smartphone,
  ShieldCheck,
  AlertCircle,
  Info,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { TontineGroup } from '../../types';

interface UssdPaymentModalProps {
  tontine: TontineGroup | null;
  isOpen: boolean;
  onClose: () => void;
}

export const UssdPaymentModal: React.FC<UssdPaymentModalProps> = ({
  tontine,
  isOpen,
  onClose,
}) => {
  const { user, submitPaymentProof, tontines } = useTontine();

  const currentTontine = tontine || tontines[0];

  // Operator selection
  const [operator, setOperator] = useState<'Orange Money' | 'MTN MoMo' | 'Wave'>('Orange Money');
  
  // Payment option
  const [paymentType, setPaymentType] = useState<'complete' | 'avance_partielle' | 'en_avance' | 'libre'>('complete');
  const [customAmount, setCustomAmount] = useState<number>(50000);

  // Computed amount based on type
  const unitPrice = currentTontine?.shareUnitPrice || 25000;
  const userShares = currentTontine?.userShares || 2;

  const calculatedAmount = React.useMemo(() => {
    switch (paymentType) {
      case 'complete':
        return unitPrice * userShares; // 50,000 FCFA
      case 'avance_partielle':
        return unitPrice * 1; // 25,000 FCFA (1 part)
      case 'en_avance':
        return unitPrice * userShares * 2; // 100,000 FCFA (2 tours)
      case 'libre':
        return customAmount || unitPrice;
    }
  }, [paymentType, unitPrice, userShares, customAmount]);

  // Operator config
  const operatorConfig = {
    'Orange Money': {
      prefix: '#150*1*1*',
      suffix: '#',
      phone: currentTontine?.operatorNumber || '690000000',
      color: 'from-orange-500 to-amber-500',
      accent: 'border-orange-500 text-orange-400 bg-orange-500/10',
    },
    'MTN MoMo': {
      prefix: '*126*1*1*',
      suffix: '#',
      phone: '670000000',
      color: 'from-yellow-400 to-amber-500',
      accent: 'border-yellow-400 text-yellow-300 bg-yellow-400/10',
    },
    'Wave': {
      prefix: '#144*1*',
      suffix: '#',
      phone: '655000000',
      color: 'from-cyan-400 to-blue-500',
      accent: 'border-cyan-400 text-cyan-300 bg-cyan-400/10',
    },
  };

  const currentOp = operatorConfig[operator];
  // Dynamic USSD syntax: e.g. #150*1*1*690000000*50000#
  const ussdCode = `${currentOp.prefix}${currentOp.phone}*${calculatedAmount}${currentOp.suffix}`;

  const [copied, setCopied] = useState(false);
  const [smsText, setSmsText] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Copy USSD
  const handleCopyUssd = () => {
    navigator.clipboard.writeText(ussdCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Auto-parse transaction ID if user pastes SMS
  useEffect(() => {
    if (smsText && !transactionId) {
      const match = smsText.match(/(?:ID|Ref|Trans\.?|Txn)[:\s]+([A-Za-z0-9.-]+)/i);
      if (match && match[1]) {
        setTransactionId(match[1]);
      }
    }
  }, [smsText, transactionId]);

  // Handle receipt screenshot upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setScreenshotPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit proof
  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transactionId && !smsText) {
      alert('Veuillez saisir au minimum la référence de transaction ou le SMS reçu.');
      return;
    }

    setIsSubmitting(true);

    const sharesCount = paymentType === 'avance_partielle' ? 1 : userShares;

    submitPaymentProof({
      tontineId: currentTontine.id,
      tontineName: currentTontine.name,
      memberId: user.id,
      memberName: user.name,
      memberPhone: user.phone,
      amount: calculatedAmount,
      type: paymentType === 'libre' ? 'complete' : paymentType,
      sharesCovered: sharesCount,
      operator,
      transactionId: transactionId || `TX-${Date.now()}`,
      smsContent: smsText,
      screenshotUrl: screenshotPreview || undefined,
    });

    setIsSubmitting(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="relative p-5 pb-4 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-800/60 to-slate-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                  Paiement Mobile Money & USSD
                </h3>
                <p className="text-xs text-slate-400">
                  {currentTontine?.name} &bull; Séance #3 ({currentTontine?.nextSessionDate})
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
        </div>

        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Operator Selector */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-2 uppercase tracking-wider">
              1. Choisissez votre opérateur Mobile Money
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Orange Money', 'MTN MoMo', 'Wave'] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setOperator(op)}
                  className={`p-3 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                    operator === op
                      ? operatorConfig[op].accent + ' font-bold ring-2 ring-emerald-500/30'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:bg-slate-800/50'
                  }`}
                >
                  <span className="text-xs">{op}</span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {op === 'Orange Money' ? '#150#' : op === 'MTN MoMo' ? '*126#' : '#144#'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Type Selection */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-2 uppercase tracking-wider">
              2. Modalité de cotisation (Vos {userShares} parts)
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPaymentType('complete')}
                className={`p-3 rounded-xl border text-left transition ${
                  paymentType === 'complete'
                    ? 'border-emerald-500 bg-emerald-500/10 text-white font-semibold'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>Complet (2 parts)</span>
                  <span className="text-emerald-400 font-bold">50 000 F</span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">Tour en cours intégral</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentType('avance_partielle')}
                className={`p-3 rounded-xl border text-left transition ${
                  paymentType === 'avance_partielle'
                    ? 'border-emerald-500 bg-emerald-500/10 text-white font-semibold'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>Avance Partielle (1 part)</span>
                  <span className="text-emerald-400 font-bold">25 000 F</span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">Solde restant au prochain</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentType('en_avance')}
                className={`p-3 rounded-xl border text-left transition ${
                  paymentType === 'en_avance'
                    ? 'border-emerald-500 bg-emerald-500/10 text-white font-semibold'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>En Avance (2 séances)</span>
                  <span className="text-emerald-400 font-bold">100 000 F</span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">Tranquillité pour 1 mois</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentType('libre')}
                className={`p-3 rounded-xl border text-left transition ${
                  paymentType === 'libre'
                    ? 'border-emerald-500 bg-emerald-500/10 text-white font-semibold'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>Montant libre</span>
                  <span className="text-emerald-400 font-bold">Personnalisé</span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">Saisie manuelle</span>
              </button>
            </div>

            {paymentType === 'libre' && (
              <div className="mt-2">
                <input
                  type="number"
                  step="5000"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(Number(e.target.value))}
                  placeholder="Ex: 75000"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}
          </div>

          {/* DYNAMIC USSD SYNTAX BOX */}
          <div className="rounded-2xl border border-slate-700 bg-slate-950 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                Syntaxe USSD Dynamique
              </span>
              <span className="text-xs font-bold text-emerald-400">
                {calculatedAmount.toLocaleString()} FCFA
              </span>
            </div>

            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between gap-2 overflow-x-auto">
              <code className="text-sm font-mono font-bold text-emerald-300 tracking-wider select-all">
                {ussdCode}
              </code>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyUssd}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition text-xs flex items-center gap-1"
                  title="Copier la syntaxe USSD"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400 font-semibold text-[11px]">Copié !</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span className="text-[11px]">Copier</span>
                    </>
                  )}
                </button>

                <a
                  href={`tel:${encodeURIComponent(ussdCode)}`}
                  className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1 transition shadow"
                  title="Lancer l'appel USSD"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span className="hidden sm:inline text-[11px]">Composer</span>
                </a>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 flex items-start gap-1">
              <Info className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
              Composez ce code depuis votre téléphone enregistré ou copiez-le dans votre composeur
              d’appels. Validez avec votre code secret Mobile Money.
            </p>
          </div>

          {/* PROOF SUBMISSION FORM */}
          <form onSubmit={handleSubmitProof} className="space-y-4 pt-2 border-t border-slate-800">
            <div>
              <label className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <FileText className="w-4 h-4 text-emerald-400" />
                3. Preuve de paiement (SMS / Capture)
              </label>
            </div>

            {/* Reference ID */}
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Numéro de Transaction / Référence Opérateur
              </label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Ex: MP261028.1402.B09123 ou TXN-89214"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* SMS text */}
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Texte du SMS de confirmation reçu
              </label>
              <textarea
                rows={2}
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                placeholder="Collez ici le SMS reçu de l'opérateur (Orange Money, MTN ou Wave)..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Simulated Screenshot Upload */}
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Capture d'écran du paiement (Optionnelle)
              </label>
              <div className="relative border-2 border-dashed border-slate-800 hover:border-slate-700 rounded-xl p-3 text-center bg-slate-950/40">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                {screenshotPreview ? (
                  <div className="flex items-center justify-center gap-3">
                    <img
                      src={screenshotPreview}
                      alt="Capture de paiement"
                      className="w-16 h-12 object-cover rounded-lg border border-slate-700"
                    />
                    <div className="text-left">
                      <span className="text-xs text-emerald-400 font-semibold block">
                        Capture chargée avec succès
                      </span>
                      <span className="text-[10px] text-slate-400">Cliquez pour changer</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1 text-slate-400">
                    <Upload className="w-5 h-5 text-slate-500" />
                    <span className="text-xs font-medium">Déposer une capture SMS ou reçu</span>
                    <span className="text-[10px] text-slate-500">PNG, JPG jusqu'à 5 Mo</span>
                  </div>
                )}
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition"
            >
              <ShieldCheck className="w-4 h-4 text-slate-950" />
              Soumettre ma Preuve au Trésorier
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
