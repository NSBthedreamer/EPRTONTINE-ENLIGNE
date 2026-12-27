import React, { useState } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  UserPlus,
  ShieldAlert,
  Smartphone,
  IdCard,
  Briefcase,
  Layers,
  ArrowRight,
  ExternalLink,
  Info,
} from 'lucide-react';
import { useTontine } from '../../context/TontineContext';
import { SignaturePad } from '../common/SignaturePad';

interface ExternalLoanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExternalLoanModal: React.FC<ExternalLoanModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { user, createExternalLoan, triggerConfetti, setCurrentRole } = useTontine();

  const [activeStep, setActiveStep] = useState<'generate_link' | 'external_form'>('generate_link');
  const [copied, setCopied] = useState(false);
  const [generatedToken, setGeneratedToken] = useState('TK-8942-EXT-MOMO');

  // External form state
  const [borrowerName, setBorrowerName] = useState('');
  const [borrowerPhone, setBorrowerPhone] = useState('');
  const [borrowerCni, setBorrowerCni] = useState('');
  const [borrowerProfession, setBorrowerProfession] = useState('');
  const [amount, setAmount] = useState<number>(100000);
  const [purpose, setPurpose] = useState('');
  const [durationMonths, setDurationMonths] = useState<number>(2);
  const [guarantorMemberId, setGuarantorMemberId] = useState(user.id);
  const [signatureData, setSignatureData] = useState<{ url: string; hash: string }>({
    url: '',
    hash: '',
  });

  if (!isOpen) return null;

  const externalUrl = `https://tontinepro.app/prets/externe?token=${generatedToken}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(externalUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleGenerateNew = () => {
    const newToken = `TK-${Math.floor(1000 + Math.random() * 9000)}-EXT`;
    setGeneratedToken(newToken);
  };



  const handleSubmitExternalForm = (e: React.FormEvent) => {
    e.preventDefault();

    if (!signatureData.url) {
      alert('La signature manuscrite du demandeur externe est obligatoire.');
      return;
    }

    const totalInterest = amount * 0.05 * durationMonths;
    const totalAmountDue = amount + totalInterest;

    // Build schedule
    const schedule = [];
    const principalPerMonth = Math.round(amount / durationMonths);
    const interestPerMonth = Math.round(totalInterest / durationMonths);

    for (let i = 1; i <= durationMonths; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() + i);
      schedule.push({
        installmentNumber: i,
        dueDate: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }),
        principalAmount: principalPerMonth,
        interestAmount: interestPerMonth,
        totalDue: principalPerMonth + interestPerMonth,
        remainingBalance: totalAmountDue - (principalPerMonth + interestPerMonth) * i,
        isPaid: false,
      });
    }

    createExternalLoan({
      borrowerType: 'externe',
      borrowerName,
      borrowerPhone,
      borrowerCni,
      borrowerProfession,
      amount,
      purpose,
      interestRateMonthly: 5,
      durationMonths,
      repaymentMode: 'echelonne',
      installmentsCount: durationMonths,
      installmentFrequency: 'Mensuelle',
      requestDate: new Date().toLocaleDateString('fr-FR'),
      dueDate: schedule[schedule.length - 1]?.dueDate || '60 jours',
      totalInterest,
      totalAmountDue,
      borrowerSignature: signatureData.url,
      borrowerSignatureTimestamp: `${new Date().toLocaleString('fr-FR')} (${signatureData.hash})`,
      guarantorMemberId,
      guarantorName: user.name,
      schedule,
      ephemeralToken: generatedToken,
    });

    triggerConfetti();
    alert(
      `Dossier externe soumis avec succès ! Une notification a été envoyée au garant (${user.name}) pour examen et co-signature solidaire.`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Prêt Externe & Liens Éphémères</h3>
                <span className="text-[10px] bg-blue-500/20 border border-blue-500/30 text-blue-300 px-2 py-0.5 rounded-full font-bold">
                  Système Garant Obligatoire
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Génération de lien sécurisé & formulaire web sans connexion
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

        {/* Tab switch between Generator and Form Simulation */}
        <div className="px-5 pt-3 pb-0 border-b border-slate-800 bg-slate-950/40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveStep('generate_link')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition ${
              activeStep === 'generate_link'
                ? 'border-blue-400 text-blue-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            1. Générateur de Lien Éphémère
          </button>
          <button
            type="button"
            onClick={() => setActiveStep('external_form')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
              activeStep === 'external_form'
                ? 'border-blue-400 text-blue-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            2. Formulaire Demandeur Externe
          </button>
        </div>

        <div className="p-5 max-h-[75vh] overflow-y-auto space-y-5">
          {activeStep === 'generate_link' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-500/30 space-y-2">
                <span className="text-xs font-bold uppercase text-blue-300 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-blue-400" />
                  Comment fonctionne le prêt pour personne externe ?
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Une personne extérieure à la tontine ne peut souscrire un prêt qu'à la condition
                  d'être parrainée par un membre actif vérifié (comme <strong>{user.name}</strong>).
                  Le lien éphémère permet à l'externe de renseigner sa CNI et sa signature sans avoir
                  besoin de créer un compte.
                </p>
                <div className="text-[11px] text-amber-300 bg-amber-950/40 p-2.5 rounded-xl border border-amber-800/40 mt-2">
                  <strong>Règle de sécurité 48h :</strong> Si la demande est rejetée par le garant ou
                  le trésorier, les données sensibles (CNI, signature) sont purgées
                  irréversiblement après 48 heures.
                </div>
              </div>

              {/* Unique Ephemeral Link Box */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <label className="text-xs font-semibold uppercase text-slate-300 tracking-wider block">
                  Lien Unique Généré pour le Demandeur
                </label>

                <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between gap-2 overflow-x-auto">
                  <code className="text-xs font-mono text-blue-300 truncate select-all">
                    {externalUrl}
                  </code>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition text-xs flex items-center gap-1 shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400 font-semibold text-[11px]">Copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span className="text-[11px]">Copier</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={handleGenerateNew}
                    className="text-xs text-slate-400 hover:text-slate-200 underline"
                  >
                    Régénérer un nouveau jeton
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveStep('external_form')}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow"
                  >
                    <span>Accéder au formulaire externe</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* External Form View (Simulates external non-logged user) */
            <form onSubmit={handleSubmitExternalForm} className="space-y-4">
              <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-800/50 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-blue-300 flex items-center gap-1">
                    <UserPlus className="w-4 h-4" /> Vue publique sans authentification
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Jeton de session : {generatedToken}
                  </span>
                </div>
              </div>

              {/* Personal Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Nom & Prénom du Demandeur
                  </label>
                  <input
                    type="text"
                    required
                    value={borrowerName}
                    onChange={(e) => setBorrowerName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Téléphone (WhatsApp / Mobile Money)
                  </label>
                  <input
                    type="text"
                    required
                    value={borrowerPhone}
                    onChange={(e) => setBorrowerPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Numéro de Pièce d'Identité (CNI / Passeport)
                  </label>
                  <input
                    type="text"
                    required
                    value={borrowerCni}
                    onChange={(e) => setBorrowerCni(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Activité / Profession
                  </label>
                  <input
                    type="text"
                    required
                    value={borrowerProfession}
                    onChange={(e) => setBorrowerProfession(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Loan Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Montant souhaité (FCFA)
                  </label>
                  <input
                    type="number"
                    step="10000"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono font-bold text-emerald-400 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Durée (Mois)
                  </label>
                  <select
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value={1}>1 Mois (30 jours)</option>
                    <option value={2}>2 Mois (60 jours)</option>
                    <option value={3}>3 Mois (90 jours)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Membre Garant Obligatoire
                  </label>
                  <select
                    value={guarantorMemberId}
                    onChange={(e) => setGuarantorMemberId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-emerald-400 font-semibold focus:outline-none focus:border-blue-500"
                  >
                    <option value={user.id}>{user.name || 'Membre Parrain'} (Garant Certifié)</option>
                  </select>
                </div>
              </div>

              {/* Purpose */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Justification / Objet du financement
                </label>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* External signature */}
              <div>
                <SignaturePad
                  signeeName={borrowerName || 'Demandeur Externe'}
                  title="Signature Manuscrite du Demandeur Externe"
                  onSave={(url, hash) => setSignatureData({ url, hash })}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-950/50 transition"
              >
                <Check className="w-4 h-4" />
                Soumettre le Dossier pour Validation du Garant
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
