import { LoanItem, NotificationItem, PaymentProof, TontineGroup, TreasuryStats, UserProfile } from '../types';

/**
 * Production Initial Defaults
 * Clean initial baseline for tontines, users, loans, and treasury ledger.
 */

export const INITIAL_USER: UserProfile = {
  id: 'usr_member_01',
  name: 'Membre Tontine',
  phone: '',
  email: '',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80',
  role: 'membre',
  kycStatus: 'NON_VERIFIE',
  kycVerifiedDate: '',
  cniNumber: '',
  reputationScore: 100,
  totalContributionsPaid: 0,
  totalDividendsEarned: 0,
  guaranteedLoansCount: 0,
};

export const INITIAL_TONTINES: TontineGroup[] = [
  {
    id: 'tontine_principale',
    name: 'Tontine Principale 2026',
    cycle: 'Cycle 2026 (Saison 1)',
    frequency: 'Bimensuelle',
    shareUnitPrice: 25000,
    totalShares: 10,
    userShares: 1,
    currentPotTotal: 0,
    currentTourIndex: 1,
    nextSessionDate: '15 Novembre 2026',
    operatorNumber: '690000000',
    operatorName: 'Orange Money',
    ussdPrefix: '#150*1*1*',
    description: 'Tontine rotative d’épargne et caisse de prêts solidaires à 5%/mois.',
    tours: [
      {
        tourNumber: 1,
        date: '15 Novembre 2026',
        memberId: 'usr_member_01',
        memberName: 'Séance d’Ouverture',
        memberAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80',
        amount: 250000,
        sharesCount: 1,
        status: 'en_cours',
        paidCount: 0,
        totalMembersCount: 10,
      },
      {
        tourNumber: 2,
        date: '30 Novembre 2026',
        memberId: 'usr_member_02',
        memberName: 'Membre Tour #2',
        memberAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&q=80',
        amount: 250000,
        sharesCount: 1,
        status: 'a_venir',
        paidCount: 0,
        totalMembersCount: 10,
      },
    ],
  },
];

export const INITIAL_PAYMENT_PROOFS: PaymentProof[] = [];

export const INITIAL_LOANS: LoanItem[] = [];

export const INITIAL_TREASURY: TreasuryStats = {
  totalTreasuryFunds: 0,
  accumulatedInterests: 0,
  activeLoansTotal: 0,
  emergencyReserveFund: 0,
  userDividendsEstimated: 0,
  userTreasurySharePercent: 0,
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_welcome',
    type: 'admin',
    title: 'Plateforme Prête & Connectée',
    message: 'Base de données Firestore connectée en temps réel. Plateforme configurée pour vos opérations de tontines et prêts solidaires.',
    timestamp: 'À l’instant',
    read: false,
    actionType: 'view_tontine',
    actionTargetId: 'tontine_principale',
  },
];
