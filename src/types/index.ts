export type UserRole = 'membre' | 'admin' | 'externe';
export type AppTab = 'dashboard' | 'tontines' | 'banque' | 'profil' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  role: 'membre' | 'admin';
  kycStatus: 'VERIFIE' | 'EN_COURS' | 'NON_VERIFIE';
  kycVerifiedDate?: string;
  cniNumber: string;
  reputationScore: number; // e.g. 98
  totalContributionsPaid: number;
  totalDividendsEarned: number;
  guaranteedLoansCount: number;
}

export interface BeneficiaryTour {
  tourNumber: number;
  date: string;
  memberId: string;
  memberName: string;
  memberAvatar: string;
  amount: number;
  sharesCount: number;
  status: 'percu' | 'en_cours' | 'a_venir';
  paidCount: number;
  totalMembersCount: number;
}

export interface TontineGroup {
  id: string;
  name: string;
  cycle: string;
  frequency: 'Hebdomadaire' | 'Bimensuelle' | 'Mensuelle';
  shareUnitPrice: number; // e.g. 25000 FCFA
  totalShares: number; // e.g. 12
  userShares: number; // e.g. 2
  currentPotTotal: number; // shareUnitPrice * totalShares = 300,000 FCFA
  currentTourIndex: number;
  nextSessionDate: string;
  operatorNumber: string; // e.g. 690000000
  operatorName: 'Orange Money' | 'MTN MoMo' | 'Wave';
  ussdPrefix: string;
  tours: BeneficiaryTour[];
  description: string;
}

export interface PaymentProof {
  id: string;
  tontineId: string;
  tontineName: string;
  memberId: string;
  memberName: string;
  memberPhone: string;
  amount: number;
  type: 'complete' | 'avance_partielle' | 'en_avance';
  sharesCovered: number;
  operator: 'Orange Money' | 'MTN MoMo' | 'Wave';
  transactionId: string;
  smsContent?: string;
  screenshotUrl?: string;
  timestamp: string;
  status: 'en_attente' | 'validee' | 'rejetee';
  adminNotes?: string;
}

export interface AmortizationScheduleItem {
  installmentNumber: number;
  dueDate: string;
  principalAmount: number;
  interestAmount: number;
  totalDue: number;
  remainingBalance: number;
  isPaid: boolean;
  paidDate?: string;
}

export interface LoanItem {
  id: string;
  reference: string;
  borrowerType: 'membre' | 'externe';
  borrowerName: string;
  borrowerPhone: string;
  borrowerCni?: string;
  borrowerProfession?: string;
  amount: number;
  purpose: string;
  interestRateMonthly: number; // e.g. 5%
  durationMonths: number;
  repaymentMode: 'in_fine' | 'echelonne';
  installmentsCount: number; // e.g. 1 to 6
  installmentFrequency: 'Hebdomadaire' | 'Bimensuelle' | 'Mensuelle';
  requestDate: string;
  dueDate: string;
  totalInterest: number;
  totalAmountDue: number;
  amountRepaid: number;
  borrowerSignature?: string;
  borrowerSignatureTimestamp?: string;
  
  // Guarantor section
  guarantorMemberId?: string;
  guarantorName?: string;
  guarantorSignature?: string;
  guarantorSignatureTimestamp?: string;
  
  // Status flow
  status: 
    | 'en_attente_garant'
    | 'en_attente_admin'
    | 'approuve_actif'
    | 'rembourse'
    | 'rejete'
    | 'donnees_purgees';
    
  // 48h countdown rule for rejected external loans
  rejectedAt?: string; // ISO string
  purgeDeadline?: string; // rejectedAt + 48 hours
  isPurged?: boolean;

  schedule: AmortizationScheduleItem[];
  ephemeralToken?: string;
}

export interface TreasuryStats {
  totalTreasuryFunds: number; // Total caisse globale
  accumulatedInterests: number; // Intérêts générés
  activeLoansTotal: number; // Prêts en cours
  emergencyReserveFund: number; // Caisse de secours
  userDividendsEstimated: number; // Dividendes estimés du membre
  userTreasurySharePercent: number; // Quote-part en %
}

export interface NotificationItem {
  id: string;
  type: 'garantie' | 'cotisation' | 'pret' | 'admin' | 'purge';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionType?: 'view_guarantor' | 'view_admin_queue' | 'view_tontine' | 'view_loan';
  actionTargetId?: string;
}
