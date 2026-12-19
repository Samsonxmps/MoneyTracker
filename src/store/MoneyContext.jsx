import React, { createContext, useContext, useEffect, useReducer, useState } from 'react';

const STORAGE_KEY = 'mymoney_store_v1';
const META_STORAGE_KEY = 'mymoney_meta_v1';

export const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'Food', color: '#f59e0b' }, // amber
  { id: 'bills', name: 'Bills', color: '#ef4444' }, // red
  { id: 'transportation', name: 'Transportation', color: '#3b82f6' }, // blue
  { id: 'education', name: 'Education', color: '#8b5cf6' }, // purple
];

export const INITIAL_STATE = {
  expenses: [],
  categories: DEFAULT_CATEGORIES,
  savings: [],
  income: [],
  settings: {
    openingBalance: 0,
    currency: '₹',
  },
};

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    return {
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      categories:
        Array.isArray(parsed.categories) && parsed.categories.length > 0
          ? parsed.categories
          : DEFAULT_CATEGORIES,
      savings: Array.isArray(parsed.savings) ? parsed.savings : [],
      income: Array.isArray(parsed.income) ? parsed.income : [],
      settings: {
        openingBalance: Number(parsed.settings?.openingBalance) || 0,
        currency: parsed.settings?.currency || '₹',
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

function loadInitialMeta() {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) {
      return {
        setupCompleted: false,
        userName: '',
        lastBackupAt: null,
        firstLaunchAt: new Date().toISOString(),
      };
    }
    const parsed = JSON.parse(raw);
    return {
      setupCompleted: Boolean(parsed.setupCompleted),
      userName: typeof parsed.userName === 'string' ? parsed.userName : '',
      lastBackupAt: parsed.lastBackupAt || null,
      firstLaunchAt: parsed.firstLaunchAt || new Date().toISOString(),
    };
  } catch {
    return {
      setupCompleted: false,
      userName: '',
      lastBackupAt: null,
      firstLaunchAt: new Date().toISOString(),
    };
  }
}

function moneyReducer(state, action) {
  switch (action.type) {
    // Expenses
    case 'ADD_EXPENSE': {
      const expense = {
        id: generateId(),
        title: action.payload.title.trim(),
        amount: Number(action.payload.amount),
        category: action.payload.category,
        date: action.payload.date,
        notes: (action.payload.notes || '').trim(),
        createdAt: Date.now(),
      };
      return { ...state, expenses: [expense, ...state.expenses] };
    }
    case 'UPDATE_EXPENSE': {
      const { id, updates } = action.payload;
      return {
        ...state,
        expenses: state.expenses.map((exp) =>
          exp.id === id
            ? {
                ...exp,
                ...updates,
                title: updates.title !== undefined ? updates.title.trim() : exp.title,
                amount: updates.amount !== undefined ? Number(updates.amount) : exp.amount,
                notes: updates.notes !== undefined ? updates.notes.trim() : exp.notes,
              }
            : exp
        ),
      };
    }
    case 'DELETE_EXPENSE': {
      return {
        ...state,
        expenses: state.expenses.filter((exp) => exp.id !== action.payload),
      };
    }

    // Categories
    case 'ADD_CATEGORY': {
      const name = action.payload.name.trim();
      const color = action.payload.color || '#6355B5';
      const newCat = {
        id: `cat-${generateId()}`,
        name,
        color,
      };
      return {
        ...state,
        categories: [...state.categories, newCat],
      };
    }

    // Income
    case 'ADD_INCOME': {
      const entry = {
        id: generateId(),
        amount: Number(action.payload.amount),
        source: action.payload.source.trim(),
        date: action.payload.date,
      };
      return { ...state, income: [entry, ...state.income] };
    }
    case 'UPDATE_INCOME': {
      const { id, updates } = action.payload;
      return {
        ...state,
        income: state.income.map((item) =>
          item.id === id
            ? {
                ...item,
                ...updates,
                amount: updates.amount !== undefined ? Number(updates.amount) : item.amount,
                source: updates.source !== undefined ? updates.source.trim() : item.source,
              }
            : item
        ),
      };
    }
    case 'DELETE_INCOME': {
      return {
        ...state,
        income: state.income.filter((item) => item.id !== action.payload),
      };
    }

    // Savings (transfers between Available Balance and Savings)
    case 'ADD_SAVINGS': {
      const entry = {
        id: generateId(),
        type: action.payload.type === 'withdraw' ? 'withdraw' : 'add',
        amount: Number(action.payload.amount),
        date: action.payload.date,
        note: (action.payload.note || '').trim(),
        createdAt: Date.now(),
      };
      return { ...state, savings: [entry, ...state.savings] };
    }
    case 'UPDATE_SAVINGS': {
      const { id, updates } = action.payload;
      return {
        ...state,
        savings: state.savings.map((item) =>
          item.id === id
            ? {
                ...item,
                ...updates,
                type:
                  updates.type !== undefined
                    ? updates.type === 'withdraw'
                      ? 'withdraw'
                      : 'add'
                    : item.type || 'add',
                amount: updates.amount !== undefined ? Number(updates.amount) : item.amount,
                note: updates.note !== undefined ? updates.note.trim() : item.note,
              }
            : item
        ),
      };
    }
    case 'DELETE_SAVINGS': {
      return {
        ...state,
        savings: state.savings.filter((item) => item.id !== action.payload),
      };
    }

    // Settings
    case 'UPDATE_SETTINGS': {
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload,
          openingBalance:
            action.payload.openingBalance !== undefined
              ? Number(action.payload.openingBalance) || 0
              : state.settings.openingBalance,
        },
      };
    }

    // Backup import / reset
    case 'IMPORT_DATA': {
      const data = action.payload;
      return {
        expenses: Array.isArray(data.expenses) ? data.expenses : [],
        categories:
          Array.isArray(data.categories) && data.categories.length > 0
            ? data.categories
            : DEFAULT_CATEGORIES,
        savings: Array.isArray(data.savings) ? data.savings : [],
        income: Array.isArray(data.income) ? data.income : [],
        settings: {
          openingBalance: Number(data.settings?.openingBalance) || 0,
          currency: data.settings?.currency || '₹',
        },
      };
    }

    case 'RESET_ALL': {
      return INITIAL_STATE;
    }

    default:
      return state;
  }
}

const MoneyContext = createContext(null);

export function MoneyProvider({ children }) {
  const [state, dispatch] = useReducer(moneyReducer, undefined, loadInitialState);
  const [meta, setMeta] = useState(loadInitialMeta);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [meta]);

  // Request persistent browser storage on first load
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }
  }, []);

  const updateMeta = (updates) => {
    setMeta((prev) => ({ ...prev, ...updates }));
  };

  const completeSetup = ({ userName, currency, openingBalance }) => {
    dispatch({
      type: 'UPDATE_SETTINGS',
      payload: {
        currency: currency || '₹',
        openingBalance: Number(openingBalance) || 0,
      },
    });
    setMeta((prev) => ({
      ...prev,
      setupCompleted: true,
      userName: (userName || '').trim(),
    }));
  };

  const resetAllData = () => {
    dispatch({ type: 'RESET_ALL' });
    setMeta({
      setupCompleted: false,
      userName: '',
      lastBackupAt: null,
      firstLaunchAt: new Date().toISOString(),
    });
  };

  const exportBackup = () => {
    const nowIso = new Date().toISOString();
    const payload = {
      app: 'MyMoney',
      version: 1,
      exportedAt: nowIso,
      userName: meta.userName || '',
      data: state,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mymoney-backup-${nowIso.slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    updateMeta({ lastBackupAt: nowIso });
  };

  const validateBackupFile = async (file) => {
    let parsed;
    try {
      const text = await file.text();
      parsed = JSON.parse(text);
    } catch {
      throw new Error('The selected file is not valid JSON.');
    }

    const data = parsed?.data ? parsed.data : parsed;
    if (
      !data ||
      typeof data !== 'object' ||
      !Array.isArray(data.expenses) ||
      !Array.isArray(data.categories) ||
      !Array.isArray(data.savings) ||
      !Array.isArray(data.income)
    ) {
      throw new Error(
        'Invalid MyMoney backup file. Expected expenses, categories, savings, and income arrays.'
      );
    }
    return {
      data,
      userName: typeof parsed?.userName === 'string' ? parsed.userName : '',
    };
  };

  const applyBackupData = ({ data, userName }) => {
    dispatch({ type: 'IMPORT_DATA', payload: data });
    setMeta((prev) => ({
      ...prev,
      setupCompleted: true,
      userName: userName || prev.userName,
    }));
  };

  return (
    <MoneyContext.Provider
      value={{
        state,
        dispatch,
        meta,
        updateMeta,
        completeSetup,
        resetAllData,
        exportBackup,
        validateBackupFile,
        applyBackupData,
      }}
    >
      {children}
    </MoneyContext.Provider>
  );
}

export function useMoney() {
  const ctx = useContext(MoneyContext);
  if (!ctx) {
    throw new Error('useMoney must be used inside MoneyProvider');
  }
  return ctx;
}
