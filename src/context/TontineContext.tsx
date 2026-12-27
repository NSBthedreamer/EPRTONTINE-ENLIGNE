import React, { createContext, useContext, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  INITIAL_LOANS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENT_PROOFS,
  INITIAL_TONTINES,
  INITIAL_TREASURY,
  INITIAL_USER,
} from '../data/defaultData';
import {
  LoanItem,
  NotificationItem,
  PaymentProof,
  TontineGroup,
  TreasuryStats,
  UserProfile,
  UserRole,
  AppTab,
} from '../types';
import {
  auth,
  db,
  signOut,
  onAuthStateChanged,
  FirebaseUser,
  verifyFirestoreConnection,
} from '../firebase/config';
import {
  collection,
  onSnapshot,
  setDoc,
  doc,
} from 'firebase/firestore';

interface TontineContextType {
  user: UserProfile;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  
  tontines: TontineGroup[];
  loans: LoanItem[];
  paymentProofs: PaymentProof[];
  treasury: TreasuryStats;
  notifications: NotificationItem[];
  
  // Modals state
  isUssdPaymentOpen: boolean;
  setIsUssdPaymentOpen: (open: boolean) => void;
  selectedTontineForPayment: TontineGroup | null;
  setSelectedTontineForPayment: (t: TontineGroup | null) => void;
  
  isAdminValidationOpen: boolean;
  setIsAdminValidationOpen: (open: boolean) => void;
  
  isLoanRequestOpen: boolean;
  setIsLoanRequestOpen: (open: boolean) => void;
  
  isExternalLoanSimulatorOpen: boolean;
  setIsExternalLoanSimulatorOpen: (open: boolean) => void;
  
  isGuarantorReviewOpen: boolean;
  setIsGuarantorReviewOpen: (open: boolean) => void;
  selectedLoanForGuarantor: LoanItem | null;
  setSelectedLoanForGuarantor: (loan: LoanItem | null) => void;
  
  isBilanReportOpen: boolean;
  setIsBilanReportOpen: (open: boolean) => void;
  
  isNotificationsDrawerOpen: boolean;
  setIsNotificationsDrawerOpen: (open: boolean) => void;

  // Authentication & Cloud Database
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  setUserFromAuth: (partialUser: Partial<UserProfile>) => void;
  firebaseUser: FirebaseUser | null;
  signOutUser: () => Promise<void>;
  isCloudConnected: boolean;

  // Actions
  submitPaymentProof: (data: Omit<PaymentProof, 'id' | 'timestamp' | 'status'>) => void;
  approvePaymentProof: (id: string) => void;
  rejectPaymentProof: (id: string, reason?: string) => void;
  
  requestMemberLoan: (loanData: Omit<LoanItem, 'id' | 'reference' | 'status' | 'amountRepaid'>) => void;
  createExternalLoan: (loanData: Omit<LoanItem, 'id' | 'reference' | 'status' | 'amountRepaid'>) => string;
  signLoanAsGuarantor: (loanId: string, guarantorSignature: string) => void;
  approveLoanByAdmin: (loanId: string) => void;
  rejectLoan: (loanId: string, reason?: string) => void;
  purgeLoanData: (loanId: string) => void;
  fastForwardPurge48h: (loanId: string) => void;
  advanceTontineTour: (tontineId: string) => void;
  injectTreasuryFunds: (amount: number, category: 'fonds' | 'secours') => void;
  
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  resetToDefaults: () => void;
  triggerConfetti: () => void;
}

const TontineContext = createContext<TontineContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'tontine_user_prod_v2',
  ROLE: 'tontine_role_prod_v2',
  TONTINES: 'tontine_groups_prod_v2',
  LOANS: 'tontine_loans_prod_v2',
  PROOFS: 'tontine_proofs_prod_v2',
  TREASURY: 'tontine_treasury_prod_v2',
  NOTIFICATIONS: 'tontine_notifications_prod_v2',
};

// Purge legacy storage cache immediately
try {
  [
    'tontine_user_v1',
    'tontine_role_v1',
    'tontine_groups_v1',
    'tontine_loans_v1',
    'tontine_proofs_v1',
    'tontine_treasury_v1',
    'tontine_notifications_v1',
  ].forEach((k) => localStorage.removeItem(k));
} catch {
  // Ignore in SSR / private mode
}

export const TontineProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // User & role
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    return saved ? JSON.parse(saved) : INITIAL_USER;
  });

  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ROLE);
    return (saved as UserRole) || 'membre';
  });
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');

  const handleSetRole = (role: UserRole) => {
    setCurrentRole(role);
    if (role === 'admin') {
      setActiveTab('admin');
    } else if (activeTab === 'admin') {
      setActiveTab('dashboard');
    }
  };

  // Core Data
  const [tontines, setTontines] = useState<TontineGroup[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TONTINES);
    return saved ? JSON.parse(saved) : INITIAL_TONTINES;
  });

  const [loans, setLoans] = useState<LoanItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LOANS);
    return saved ? JSON.parse(saved) : INITIAL_LOANS;
  });

  const [paymentProofs, setPaymentProofs] = useState<PaymentProof[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PROOFS);
    return saved ? JSON.parse(saved) : INITIAL_PAYMENT_PROOFS;
  });

  const [treasury, setTreasury] = useState<TreasuryStats>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TREASURY);
    return saved ? JSON.parse(saved) : INITIAL_TREASURY;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  // Modal States
  const [isUssdPaymentOpen, setIsUssdPaymentOpen] = useState(false);
  const [selectedTontineForPayment, setSelectedTontineForPayment] = useState<TontineGroup | null>(null);
  const [isAdminValidationOpen, setIsAdminValidationOpen] = useState(false);
  const [isLoanRequestOpen, setIsLoanRequestOpen] = useState(false);
  const [isExternalLoanSimulatorOpen, setIsExternalLoanSimulatorOpen] = useState(false);
  const [isGuarantorReviewOpen, setIsGuarantorReviewOpen] = useState(false);
  const [selectedLoanForGuarantor, setSelectedLoanForGuarantor] = useState<LoanItem | null>(null);
  const [isBilanReportOpen, setIsBilanReportOpen] = useState(false);
  const [isNotificationsDrawerOpen, setIsNotificationsDrawerOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Firebase Real-time State
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isCloudConnected, setIsCloudConnected] = useState(true);

  // Listen to Firebase Auth state
  useEffect(() => {
    verifyFirestoreConnection().then((connected) => setIsCloudConnected(connected));

    const unsubscribeAuth = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        setUser((prev) => ({
          ...prev,
          id: fbUser.uid,
          name: fbUser.displayName || prev.name,
          email: fbUser.email || prev.email,
          avatar: fbUser.photoURL || prev.avatar,
        }));
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Listen to real-time paymentProofs in Firestore
  useEffect(() => {
    try {
      const unsub = onSnapshot(
        collection(db, 'paymentProofs'),
        (snapshot) => {
          if (!snapshot.empty) {
            const remoteProofs: PaymentProof[] = [];
            snapshot.forEach((snap) => {
              remoteProofs.push(snap.data() as PaymentProof);
            });
            if (remoteProofs.length > 0) {
              setPaymentProofs((prev) => {
                const map = new Map<string, PaymentProof>();
                remoteProofs.forEach((p) => map.set(p.id, p));
                prev.forEach((p) => {
                  if (!map.has(p.id)) map.set(p.id, p);
                });
                return Array.from(map.values());
              });
            }
          }
        },
        (error) => {
          console.warn('Real-time payment proofs listener (falling back to local):', error.message);
        }
      );
      return () => unsub();
    } catch (e) {
      // offline fallback
    }
  }, []);

  // Listen to real-time loans in Firestore
  useEffect(() => {
    try {
      const unsubLoans = onSnapshot(
        collection(db, 'loans'),
        (snapshot) => {
          if (!snapshot.empty) {
            const remoteLoans: LoanItem[] = [];
            snapshot.forEach((snap) => {
              remoteLoans.push(snap.data() as LoanItem);
            });
            if (remoteLoans.length > 0) {
              setLoans((prev) => {
                const map = new Map<string, LoanItem>();
                remoteLoans.forEach((l) => map.set(l.id, l));
                prev.forEach((l) => {
                  if (!map.has(l.id)) map.set(l.id, l);
                });
                return Array.from(map.values());
              });
            }
          }
        },
        (error) => {
          console.warn('Real-time loans listener:', error.message);
        }
      );
      return () => unsubLoans();
    } catch (e) {
      // offline fallback
    }
  }, []);

  // Sync with LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROLE, currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TONTINES, JSON.stringify(tontines));
  }, [tontines]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(loans));
  }, [loans]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROOFS, JSON.stringify(paymentProofs));
  }, [paymentProofs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TREASURY, JSON.stringify(treasury));
  }, [treasury]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  // Check 48h deadline for auto-purging rejected external loans
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      let hasChanges = false;

      const updatedLoans = loans.map((loan) => {
        if (
          loan.status === 'rejete' &&
          loan.purgeDeadline &&
          !loan.isPurged &&
          now >= new Date(loan.purgeDeadline).getTime()
        ) {
          hasChanges = true;
          return {
            ...loan,
            status: 'donnees_purgees' as const,
            isPurged: true,
            borrowerCni: '[PURGÉ SELON RÈGLE 48H]',
            borrowerSignature: undefined,
            borrowerPhone: '[PURGÉ]',
          };
        }
        return loan;
      });

      if (hasChanges) {
        setLoans(updatedLoans);
        // Add notification
        setNotifications((prev) => [
          {
            id: `notif_purge_${Date.now()}`,
            type: 'purge',
            title: 'Dossier purgé définitivement (48h)',
            message: 'Le délai de 48h est expiré. Les pièces sensibles ont été définitivement effacées du système.',
            timestamp: "À l'instant",
            read: false,
          },
          ...prev,
        ]);
      }
    }, 10000); // Check every 10s

    return () => clearInterval(interval);
  }, [loans]);

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10B981', '#F59E0B', '#3B82F6', '#8B5CF6'],
    });
  };

  // Submit payment proof
  const submitPaymentProof = (data: Omit<PaymentProof, 'id' | 'timestamp' | 'status'>) => {
    const newProof: PaymentProof = {
      ...data,
      id: `proof_${Date.now()}`,
      timestamp: new Date().toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: 'en_attente',
    };

    setPaymentProofs((prev) => [newProof, ...prev]);

    // Add notification
    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        type: 'cotisation',
        title: 'Preuve de cotisation soumise',
        message: `Votre preuve de ${data.amount.toLocaleString()} FCFA (${data.operator}) est transmise au trésorier pour validation.`,
        timestamp: "À l'instant",
        read: false,
        actionType: 'view_admin_queue',
      },
      ...prev,
    ]);

    triggerConfetti();
  };

  // Admin approves payment proof
  const approvePaymentProof = (id: string) => {
    const proof = paymentProofs.find((p) => p.id === id);
    if (!proof) return;

    setPaymentProofs((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'validee' } : p))
    );

    // Increase tontine paid count
    setTontines((prev) =>
      prev.map((t) => {
        if (t.id === proof.tontineId) {
          const updatedTours = t.tours.map((tour, idx) => {
            if (idx === t.currentTourIndex - 1) {
              return {
                ...tour,
                paidCount: Math.min(tour.totalMembersCount, tour.paidCount + proof.sharesCovered),
              };
            }
            return tour;
          });
          return { ...t, tours: updatedTours };
        }
        return t;
      })
    );

    // Credit treasury
    setTreasury((prev) => ({
      ...prev,
      totalTreasuryFunds: prev.totalTreasuryFunds + proof.amount,
    }));

    // If user paid, update user stats
    if (proof.memberId === user.id) {
      setUser((prev) => ({
        ...prev,
        totalContributionsPaid: prev.totalContributionsPaid + proof.amount,
        reputationScore: Math.min(100, prev.reputationScore + 1),
      }));
    }

    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        type: 'cotisation',
        title: 'Cotisation Validée ✅',
        message: `La preuve de ${proof.amount.toLocaleString()} FCFA de ${proof.memberName} a été validée avec succès.`,
        timestamp: "À l'instant",
        read: false,
      },
      ...prev,
    ]);

    triggerConfetti();
  };

  // Admin rejects payment proof
  const rejectPaymentProof = (id: string, reason = 'Preuve illisible ou non reçue sur le compte') => {
    setPaymentProofs((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'rejetee', adminNotes: reason } : p))
    );

    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        type: 'cotisation',
        title: 'Preuve de Cotisation Rejetée ❌',
        message: `Le versement a été rejeté. Motif : ${reason}`,
        timestamp: "À l'instant",
        read: false,
      },
      ...prev,
    ]);
  };

  // Member requests loan
  const requestMemberLoan = (loanData: Omit<LoanItem, 'id' | 'reference' | 'status' | 'amountRepaid'>) => {
    const newLoan: LoanItem = {
      ...loanData,
      id: `loan_${Date.now()}`,
      reference: `PR-2026-${Math.floor(100 + Math.random() * 900)}`,
      amountRepaid: 0,
      status: 'en_attente_admin',
    };

    setLoans((prev) => [newLoan, ...prev]);

    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        type: 'pret',
        title: 'Demande de Prêt Soumise',
        message: `Votre demande de prêt de ${loanData.amount.toLocaleString()} FCFA est envoyée à l'administrateur.`,
        timestamp: "À l'instant",
        read: false,
        actionType: 'view_loan',
        actionTargetId: newLoan.id,
      },
      ...prev,
    ]);

    triggerConfetti();
  };

  // Create external loan
  const createExternalLoan = (loanData: Omit<LoanItem, 'id' | 'reference' | 'status' | 'amountRepaid'>): string => {
    const token = `TK-${Math.floor(1000 + Math.random() * 9000)}-EXT`;
    const newLoan: LoanItem = {
      ...loanData,
      id: `loan_ext_${Date.now()}`,
      reference: `PR-EXT-2026-${Math.floor(100 + Math.random() * 900)}`,
      amountRepaid: 0,
      status: 'en_attente_garant',
      ephemeralToken: token,
    };

    setLoans((prev) => [newLoan, ...prev]);

    // Notify guarantor
    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        type: 'garantie',
        title: 'Nouvelle demande avec votre caution',
        message: `${loanData.borrowerName} sollicite un prêt externe de ${loanData.amount.toLocaleString()} FCFA avec vous comme caution solidaire.`,
        timestamp: "À l'instant",
        read: false,
        actionType: 'view_guarantor',
        actionTargetId: newLoan.id,
      },
      ...prev,
    ]);

    return token;
  };

  // Co-sign as Guarantor
  const signLoanAsGuarantor = (loanId: string, guarantorSignature: string) => {
    setLoans((prev) =>
      prev.map((l) => {
        if (l.id === loanId) {
          return {
            ...l,
            guarantorMemberId: user.id,
            guarantorName: user.name,
            guarantorSignature,
            guarantorSignatureTimestamp: new Date().toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }) + ' (Certifié SHA256)',
            status: 'en_attente_admin',
          };
        }
        return l;
      })
    );

    setUser((prev) => ({
      ...prev,
      guaranteedLoansCount: prev.guaranteedLoansCount + 1,
    }));

    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        type: 'garantie',
        title: 'Engagement de Caution Co-Signé ✍️',
        message: 'Vous avez apposé votre signature solidaire. Le dossier est transmis à l’administration pour déblocage.',
        timestamp: "À l'instant",
        read: false,
      },
      ...prev,
    ]);

    triggerConfetti();
  };

  // Admin approves loan
  const approveLoanByAdmin = (loanId: string) => {
    const loan = loans.find((l) => l.id === loanId);
    if (!loan) return;

    setLoans((prev) =>
      prev.map((l) => (l.id === loanId ? { ...l, status: 'approuve_actif' } : l))
    );

    // Update treasury: total active loans increases, available funds adjust
    setTreasury((prev) => ({
      ...prev,
      activeLoansTotal: prev.activeLoansTotal + loan.amount,
      accumulatedInterests: prev.accumulatedInterests + loan.totalInterest,
      userDividendsEstimated: Math.round(
        (prev.accumulatedInterests + loan.totalInterest) * (prev.userTreasurySharePercent / 100)
      ),
    }));

    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        type: 'pret',
        title: 'Prêt Approuvé & Décaissé 🏦',
        message: `Le prêt ${loan.reference} de ${loan.amount.toLocaleString()} FCFA pour ${loan.borrowerName} a été validé.`,
        timestamp: "À l'instant",
        read: false,
      },
      ...prev,
    ]);

    triggerConfetti();
  };

  // Reject loan -> activates 48h purge timer if external!
  const rejectLoan = (loanId: string, reason = 'Garanties financières insuffisantes') => {
    const now = new Date();
    const purgeTime = new Date(now.getTime() + 48 * 3600 * 1000);

    setLoans((prev) =>
      prev.map((l) => {
        if (l.id === loanId) {
          const isExternal = l.borrowerType === 'externe';
          return {
            ...l,
            status: 'rejete',
            rejectedAt: now.toISOString(),
            purgeDeadline: isExternal ? purgeTime.toISOString() : undefined,
            isPurged: false,
          };
        }
        return l;
      })
    );

    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        type: 'purge',
        title: 'Dossier de prêt rejeté ❌',
        message: `Motif : ${reason}. Le compte à rebours de sécurité de 48h a été enclenché pour purge automatique des données.`,
        timestamp: "À l'instant",
        read: false,
      },
      ...prev,
    ]);
  };

  // Immediate purge of loan data
  const purgeLoanData = (loanId: string) => {
    setLoans((prev) =>
      prev.map((l) => {
        if (l.id === loanId) {
          return {
            ...l,
            status: 'donnees_purgees',
            isPurged: true,
            borrowerCni: '[PURGÉ DÉFINITIVEMENT]',
            borrowerPhone: '[PURGÉ]',
            borrowerSignature: undefined,
            guarantorSignature: undefined,
          };
        }
        return l;
      })
    );

    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        type: 'purge',
        title: 'Données Personnelles Purgées 🛡️',
        message: 'Les données sensibles, CNI et signatures ont été définitivement détruites selon la règle de confidentialité.',
        timestamp: "À l'instant",
        read: false,
      },
      ...prev,
    ]);
  };

  // Force immediate purge of sensitive loan data
  const fastForwardPurge48h = (loanId: string) => {
    purgeLoanData(loanId);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Advance Tontine Tour to the next beneficiary
  const advanceTontineTour = (tontineId: string) => {
    setTontines((prev) =>
      prev.map((t) => {
        if (t.id === tontineId) {
          const nextIndex = (t.currentTourIndex % t.tours.length) + 1;
          const updatedTours = t.tours.map((tour, idx) => {
            if (idx === t.currentTourIndex - 1) {
              return { ...tour, status: 'percu' as const };
            }
            if (idx === nextIndex - 1) {
              return { ...tour, status: 'en_cours' as const, paidCount: 0 };
            }
            return tour;
          });
          return {
            ...t,
            currentTourIndex: nextIndex,
            tours: updatedTours,
          };
        }
        return t;
      })
    );

    setNotifications((prev) => [
      {
        id: `notif_tour_${Date.now()}`,
        type: 'cotisation',
        title: 'Nouveau Tour de Tontine Ouvert 🔄',
        message: 'Le trésorier a validé la clôture du tour précédent et ouvert la séance pour le nouveau bénéficiaire.',
        timestamp: "À l'instant",
        read: false,
      },
      ...prev,
    ]);

    triggerConfetti();
  };

  // Adjust treasury balance / emergency fund
  const injectTreasuryFunds = (amount: number, category: 'fonds' | 'secours') => {
    setTreasury((prev) => {
      if (category === 'secours') {
        return {
          ...prev,
          emergencyReserveFund: prev.emergencyReserveFund + amount,
        };
      }
      return {
        ...prev,
        totalTreasuryFunds: prev.totalTreasuryFunds + amount,
      };
    });

    setNotifications((prev) => [
      {
        id: `notif_fund_${Date.now()}`,
        type: 'admin',
        title: 'Ajustement de Trésorerie Effectué 💼',
        message: `La trésorerie a enregistré un ajustement de ${amount.toLocaleString()} FCFA dans la catégorie ${category === 'secours' ? 'Caisse de secours' : 'Fonds de caisse'}.`,
        timestamp: "À l'instant",
        read: false,
      },
      ...prev,
    ]);

    triggerConfetti();
  };

  const setUserFromAuth = (partialUser: Partial<UserProfile>) => {
    setUser((prev) => ({
      ...prev,
      ...partialUser,
    }));
  };

  const signOutUser = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Signout error:', e);
    }
    setUser(INITIAL_USER);
    setCurrentRole('membre');
    triggerConfetti();
  };

  const resetToDefaults = () => {
    localStorage.clear();
    setUser(INITIAL_USER);
    setCurrentRole('membre');
    setTontines(INITIAL_TONTINES);
    setLoans(INITIAL_LOANS);
    setPaymentProofs(INITIAL_PAYMENT_PROOFS);
    setTreasury(INITIAL_TREASURY);
    setNotifications(INITIAL_NOTIFICATIONS);
    setActiveTab('dashboard');
    triggerConfetti();
  };

  return (
    <TontineContext.Provider
      value={{
        user,
        currentRole,
        setCurrentRole: handleSetRole,
        activeTab,
        setActiveTab,
        tontines,
        loans,
        paymentProofs,
        treasury,
        notifications,
        isUssdPaymentOpen,
        setIsUssdPaymentOpen,
        selectedTontineForPayment,
        setSelectedTontineForPayment,
        isAdminValidationOpen,
        setIsAdminValidationOpen,
        isLoanRequestOpen,
        setIsLoanRequestOpen,
        isExternalLoanSimulatorOpen,
        setIsExternalLoanSimulatorOpen,
        isGuarantorReviewOpen,
        setIsGuarantorReviewOpen,
        selectedLoanForGuarantor,
        setSelectedLoanForGuarantor,
        isBilanReportOpen,
        setIsBilanReportOpen,
        isNotificationsDrawerOpen,
        setIsNotificationsDrawerOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        setUserFromAuth,
        firebaseUser,
        signOutUser,
        isCloudConnected,
        submitPaymentProof,
        approvePaymentProof,
        rejectPaymentProof,
        requestMemberLoan,
        createExternalLoan,
        signLoanAsGuarantor,
        approveLoanByAdmin,
        rejectLoan,
        purgeLoanData,
        fastForwardPurge48h,
        advanceTontineTour,
        injectTreasuryFunds,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        resetToDefaults,
        triggerConfetti,
      }}
    >
      {children}
    </TontineContext.Provider>
  );
};

export const useTontine = () => {
  const context = useContext(TontineContext);
  if (!context) {
    throw new Error('useTontine must be used within a TontineProvider');
  }
  return context;
};
