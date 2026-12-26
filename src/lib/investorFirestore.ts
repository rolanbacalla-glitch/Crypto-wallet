import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  AuditEntryStatus,
  AuditLogEntry,
  DailyBrief,
  InvestorHolding,
  InvestorHubState,
  SignalChecklistItem,
  ThresholdRules,
} from '../types/investorHub';

const SAFE_ID_RE = /^[a-zA-Z0-9_-]+$/;

function sanitizeDocId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  if (cleaned && SAFE_ID_RE.test(cleaned)) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(value: unknown, maxLen: number, fallback = ''): string {
  const str = typeof value === 'string' ? value : fallback;
  return str.slice(0, maxLen);
}

function clampList(list: unknown, maxSize: number, maxItemLen = 300): string[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxSize)
    .map((item) => item.trim().slice(0, maxItemLen));
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.min(max, Math.max(min, n));
}

function sanitizeIsoDate(raw: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : new Date().toISOString().slice(0, 10);
}

function tsToIso(value: unknown, fallback: string): string {
  if (value && typeof (value as Timestamp).toDate === 'function') {
    return (value as Timestamp).toDate().toISOString();
  }
  if (typeof value === 'string' && value.length > 0) return value;
  return fallback;
}

function sanitizeThresholds(t: ThresholdRules): ThresholdRules {
  return {
    minStablecoinPct: clampNum(t.minStablecoinPct, 0, 100, 15),
    maxBtcDriftPct: clampNum(t.maxBtcDriftPct, 0, 100, 10),
    maxFundingRatePct: clampNum(t.maxFundingRatePct, 0, 10, 0.05),
    minAuditScore: clampNum(t.minAuditScore, 0, 20, 14),
  };
}

function serializeBrief(ownerId: string, brief: DailyBrief) {
  return {
    ownerId,
    date: sanitizeIsoDate(brief.date),
    headline: clampStr(brief.headline.trim() || 'Untitled Brief', 200),
    regimeNote: clampStr(brief.regimeNote, 200),
    source:
      brief.source === 'Seeded Baseline' ||
      brief.source === 'Ollama 8AM Brief' ||
      brief.source === 'Manual Note'
        ? brief.source
        : 'Manual Note',
    focusTags: clampList(brief.focusTags, 10, 40),
    sections: {
      macroLiquidity: clampStr(brief.sections.macroLiquidity, 4000),
      onChainDefi: clampStr(brief.sections.onChainDefi, 4000),
      stablecoinsRwa: clampStr(brief.sections.stablecoinsRwa, 4000),
      securityCustody: clampStr(brief.sections.securityCustody, 4000),
    },
    bearCase: {
      biasesFlagged: clampList(brief.bearCase.biasesFlagged, 10, 60),
      bearCaseSummary: clampStr(brief.bearCase.bearCaseSummary, 4000),
      invalidationConditions: clampList(brief.bearCase.invalidationConditions, 15, 400),
    },
  };
}

function serializeAudit(ownerId: string, entry: AuditLogEntry) {
  return {
    ownerId,
    date: sanitizeIsoDate(entry.date),
    assetAction: clampStr(entry.assetAction.trim() || 'Decision Log', 200),
    hypothesis: clampStr(entry.hypothesis, 2000),
    invalidationCondition: clampStr(entry.invalidationCondition, 2000),
    biasChecklist: clampList(entry.biasChecklist, 12, 60),
    rubric: {
      thesisClarity: clampNum(entry.rubric.thesisClarity, 0, 5, 0),
      dataVerification: clampNum(entry.rubric.dataVerification, 0, 5, 0),
      riskPositionSizing: clampNum(entry.rubric.riskPositionSizing, 0, 5, 0),
      biasBearCheck: clampNum(entry.rubric.biasBearCheck, 0, 5, 0),
    },
    humanSignOff: Boolean(entry.humanSignOff),
    status:
      entry.status === 'Active' || entry.status === 'Invalidated' || entry.status === 'Reviewed'
        ? entry.status
        : 'Active',
  };
}

function serializeHolding(ownerId: string, h: InvestorHolding) {
  return {
    ownerId,
    symbol: clampStr(h.symbol.trim() || 'ASSET', 16),
    name: clampStr(h.name.trim() || 'Asset', 80),
    custodyNote: clampStr(h.custodyNote, 120),
    bucketId:
      h.bucketId === 'core_sov' ||
      h.bucketId === 'smart_contracts' ||
      h.bucketId === 'stablecoin_reserve' ||
      h.bucketId === 'asymmetric_bets'
        ? h.bucketId
        : 'asymmetric_bets',
    gbpAmount: clampNum(h.gbpAmount, 0, 100_000_000, 0),
    thesis: clampStr(h.thesis, 2000),
    targetHorizon: clampStr(h.targetHorizon, 120),
    invalidationTrigger: clampStr(h.invalidationTrigger, 2000),
  };
}

function serializeSignal(ownerId: string, s: SignalChecklistItem) {
  return {
    ownerId,
    label: clampStr(s.label.trim() || 'Signal', 160),
    category: clampStr(s.category, 80),
    cadence: clampStr(s.cadence, 80),
    targetFocus: clampStr(s.targetFocus, 400),
    currentReading: clampStr(s.currentReading, 240),
    checkedToday: Boolean(s.checkedToday),
    lastCheckedAt:
      typeof s.lastCheckedAt === 'string' && s.lastCheckedAt.length > 0
        ? clampStr(s.lastCheckedAt, 64)
        : null,
  };
}

export interface LoadedCloudWorkspace {
  state: InvestorHubState;
  watchlistIds: string[];
  alertCoinIds: string[];
  seeded: boolean;
}

/**
 * Loads the signed-in user's workspace from Firestore (bounded one-time reads).
 * If this is their very first sign-in, seeds their initial baseline atomically in a single batch.
 */
export async function loadOrSeedCloudWorkspace(
  user: User,
  seedState: InvestorHubState,
  initialWatchlistIds: string[],
  initialAlertCoinIds: string[]
): Promise<LoadedCloudWorkspace> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const nowIso = new Date().toISOString();

  let profileSnap;
  try {
    profileSnap = await getDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  if (!profileSnap.exists()) {
    const batch = writeBatch(db);
    const displayName = clampStr(user.displayName || seedState.account.name || 'Investor', 120);
    const email = clampStr(user.email || seedState.account.email, 254);

    batch.set(doc(db, 'users', uid), {
      ownerId: uid,
      email,
      displayName,
      domain: clampStr(seedState.account.domain || 'nest-wallet.app', 120),
      rolePromptText: clampStr(seedState.rolePromptText, 12000),
      thresholds: sanitizeThresholds(seedState.thresholds),
      watchlistIds: clampList(initialWatchlistIds, 40, 64),
      alertCoinIds: clampList(initialAlertCoinIds, 40, 64),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const brief of seedState.briefs.slice(0, 10)) {
      const id = sanitizeDocId(brief.id, 'brief');
      batch.set(doc(db, 'users', uid, 'briefs', id), {
        ...serializeBrief(uid, brief),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const entry of seedState.auditLogs.slice(0, 10)) {
      const id = sanitizeDocId(entry.id, 'audit');
      batch.set(doc(db, 'users', uid, 'auditLogs', id), {
        ...serializeAudit(uid, entry),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const holding of seedState.holdings.slice(0, 10)) {
      const id = sanitizeDocId(holding.id, 'hold');
      batch.set(doc(db, 'users', uid, 'holdings', id), {
        ...serializeHolding(uid, holding),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const signal of seedState.signals.slice(0, 10)) {
      const id = sanitizeDocId(signal.id, 'sig');
      batch.set(doc(db, 'users', uid, 'signals', id), {
        ...serializeSignal(uid, signal),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, userPath);
    }

    return {
      state: {
        ...seedState,
        account: {
          signedIn: true,
          name: displayName,
          email,
          domain: seedState.account.domain || 'nest-wallet.app',
        },
        lastUpdatedAt: nowIso,
      },
      watchlistIds: clampList(initialWatchlistIds, 40, 64),
      alertCoinIds: clampList(initialAlertCoinIds, 40, 64),
      seeded: true,
    };
  }

  const profileData = profileSnap.data();

  const [briefsSnap, auditSnap, holdingsSnap, signalsSnap] = await Promise.all([
    getDocs(querySafe(uid, 'briefs')).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/briefs`)
    ),
    getDocs(querySafe(uid, 'auditLogs')).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/auditLogs`)
    ),
    getDocs(querySafe(uid, 'holdings')).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/holdings`)
    ),
    getDocs(querySafe(uid, 'signals')).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/signals`)
    ),
  ]);

  const briefs: DailyBrief[] = briefsSnap.docs
    .map((d) => {
      const data = d.data();
      return {
        id: d.id,
        date: data.date as string,
        headline: data.headline as string,
        regimeNote: data.regimeNote as string,
        source: data.source as DailyBrief['source'],
        focusTags: Array.isArray(data.focusTags) ? (data.focusTags as string[]) : [],
        sections: data.sections as DailyBrief['sections'],
        bearCase: data.bearCase as DailyBrief['bearCase'],
        createdAt: tsToIso(data.createdAt, nowIso),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const auditLogs: AuditLogEntry[] = auditSnap.docs
    .map((d) => {
      const data = d.data();
      return {
        id: d.id,
        date: data.date as string,
        assetAction: data.assetAction as string,
        hypothesis: data.hypothesis as string,
        invalidationCondition: data.invalidationCondition as string,
        biasChecklist: Array.isArray(data.biasChecklist) ? (data.biasChecklist as string[]) : [],
        rubric: data.rubric as AuditLogEntry['rubric'],
        humanSignOff: Boolean(data.humanSignOff),
        status: data.status as AuditEntryStatus,
        createdAt: tsToIso(data.createdAt, nowIso),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const holdings: InvestorHolding[] = holdingsSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      symbol: data.symbol as string,
      name: data.name as string,
      custodyNote: data.custodyNote as string,
      bucketId: data.bucketId as InvestorHolding['bucketId'],
      gbpAmount: Number(data.gbpAmount) || 0,
      thesis: data.thesis as string,
      targetHorizon: data.targetHorizon as string,
      invalidationTrigger: data.invalidationTrigger as string,
      updatedAt: tsToIso(data.updatedAt, nowIso),
    };
  });

  const signals: SignalChecklistItem[] = signalsSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      label: data.label as string,
      category: data.category as string,
      cadence: data.cadence as string,
      targetFocus: data.targetFocus as string,
      currentReading: data.currentReading as string,
      checkedToday: Boolean(data.checkedToday),
      lastCheckedAt: (data.lastCheckedAt as string | null) ?? null,
    };
  });

  return {
    state: {
      holdings: holdings.length > 0 ? holdings : seedState.holdings,
      briefs: briefs.length > 0 ? briefs : seedState.briefs,
      auditLogs,
      signals: signals.length > 0 ? signals : seedState.signals,
      thresholds: sanitizeThresholds(
        (profileData.thresholds as ThresholdRules) || seedState.thresholds
      ),
      rolePromptText:
        typeof profileData.rolePromptText === 'string' && profileData.rolePromptText.trim()
          ? profileData.rolePromptText
          : seedState.rolePromptText,
      account: {
        signedIn: true,
        name: (profileData.displayName as string) || user.displayName || 'Investor',
        email: (profileData.email as string) || user.email || '',
        domain: (profileData.domain as string) || seedState.account.domain,
      },
      lastUpdatedAt: tsToIso(profileData.updatedAt, nowIso),
    },
    watchlistIds: Array.isArray(profileData.watchlistIds)
      ? (profileData.watchlistIds as string[])
      : initialWatchlistIds,
    alertCoinIds: Array.isArray(profileData.alertCoinIds)
      ? (profileData.alertCoinIds as string[])
      : initialAlertCoinIds,
    seeded: false,
  };
}

function querySafe(uid: string, subcollection: string) {
  return query(
    collection(db, 'users', uid, subcollection),
    where('ownerId', '==', uid),
    limit(100)
  );
}

export async function saveBriefCloud(uid: string, brief: DailyBrief): Promise<void> {
  const id = sanitizeDocId(brief.id, 'brief');
  const path = `users/${uid}/briefs/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'briefs', id), {
      ...serializeBrief(uid, brief),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteBriefCloud(uid: string, briefId: string): Promise<void> {
  const id = sanitizeDocId(briefId, 'brief');
  const path = `users/${uid}/briefs/${id}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'briefs', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveAuditCloud(uid: string, entry: AuditLogEntry): Promise<void> {
  const id = sanitizeDocId(entry.id, 'audit');
  const path = `users/${uid}/auditLogs/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'auditLogs', id), {
      ...serializeAudit(uid, entry),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateAuditStatusCloud(
  uid: string,
  entryId: string,
  status: AuditEntryStatus
): Promise<void> {
  const id = sanitizeDocId(entryId, 'audit');
  const path = `users/${uid}/auditLogs/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'auditLogs', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveHoldingCloud(uid: string, holding: InvestorHolding): Promise<void> {
  const id = sanitizeDocId(holding.id, 'hold');
  const path = `users/${uid}/holdings/${id}`;
  try {
    const serialized = serializeHolding(uid, holding);
    await updateDoc(doc(db, 'users', uid, 'holdings', id), {
      symbol: serialized.symbol,
      name: serialized.name,
      custodyNote: serialized.custodyNote,
      bucketId: serialized.bucketId,
      gbpAmount: serialized.gbpAmount,
      thesis: serialized.thesis,
      targetHorizon: serialized.targetHorizon,
      invalidationTrigger: serialized.invalidationTrigger,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateSignalCheckCloud(
  uid: string,
  signalId: string,
  checkedToday: boolean,
  lastCheckedAt: string | null
): Promise<void> {
  const id = sanitizeDocId(signalId, 'sig');
  const path = `users/${uid}/signals/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'signals', id), {
      checkedToday,
      lastCheckedAt: lastCheckedAt ? clampStr(lastCheckedAt, 64) : null,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateSignalReadingCloud(
  uid: string,
  signalId: string,
  currentReading: string
): Promise<void> {
  const id = sanitizeDocId(signalId, 'sig');
  const path = `users/${uid}/signals/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'signals', id), {
      currentReading: clampStr(currentReading, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateThresholdsCloud(
  uid: string,
  thresholds: ThresholdRules
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      thresholds: sanitizeThresholds(thresholds),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateRolePromptCloud(uid: string, rolePromptText: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      rolePromptText: clampStr(rolePromptText, 12000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateMobileListsCloud(
  uid: string,
  field: 'watchlistIds' | 'alertCoinIds',
  ids: string[]
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      [field]: clampList(ids, 40, 64),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
