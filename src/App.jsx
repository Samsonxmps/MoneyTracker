import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  FileBarChart2,
  Info,
  LayoutDashboard,
  PiggyBank,
  RefreshCw,
  Settings,
  Smartphone,
  Upload,
  Wallet,
} from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { MoneyProvider, useMoney } from './store/MoneyContext';
import { formatDate, getCurrentMonthKey } from './utils/formatters';
import TrackerPage from './pages/TrackerPage';
import SavingsPage from './pages/SavingsPage';
import ReportPage from './pages/ReportPage';
import WelcomeSetupModal from './components/WelcomeSetupModal';
import SettingsModal from './components/SettingsModal';
import AboutModal from './components/AboutModal';
import ConfirmDialog from './components/ConfirmDialog';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function AppShell() {
  const { meta, exportBackup, validateBackupFile, applyBackupData } = useMoney();
  const [activeTab, setActiveTab] = useState('tracker'); // 'tracker' | 'savings' | 'report'
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey());
  const [backupMsg, setBackupMsg] = useState({ text: '', isError: false });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState(null);
  const [reminderDismissed, setReminderDismissed] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const fileInputRef = useRef(null);

  // PWA Service Worker update prompt
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  // Capture browser install prompt for "Install app" button
  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const validated = await validateBackupFile(file);
      setPendingImport(validated);
    } catch (err) {
      setBackupMsg({ text: err?.message || 'Failed to read backup file.', isError: true });
      setTimeout(() => setBackupMsg({ text: '', isError: false }), 5000);
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmImport = () => {
    if (!pendingImport) return;
    applyBackupData(pendingImport);
    setPendingImport(null);
    setBackupMsg({ text: 'Backup restored successfully.', isError: false });
    setTimeout(() => setBackupMsg({ text: '', isError: false }), 4000);
  };

  const lastBackupLabel = meta.lastBackupAt
    ? formatDate(meta.lastBackupAt.slice(0, 10))
    : 'Never';

  const isBackupOverdue = useMemo(() => {
    if (!meta.setupCompleted || reminderDismissed) return false;
    const referenceDate = meta.lastBackupAt || meta.firstLaunchAt;
    if (!referenceDate) return false;
    const elapsed = Date.now() - new Date(referenceDate).getTime();
    return elapsed > THIRTY_DAYS_MS;
  }, [meta.setupCompleted, meta.lastBackupAt, meta.firstLaunchAt, reminderDismissed]);

  const navItems = [
    { id: 'tracker', label: 'Tracker', icon: LayoutDashboard },
    { id: 'savings', label: 'Savings', icon: PiggyBank },
    { id: 'report', label: 'Report Generator', icon: FileBarChart2 },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#253141] flex flex-col">
      {/* PWA Update Available Banner */}
      {needRefresh && (
        <div className="bg-[#253141] px-4 py-2 text-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-2 font-medium">
              <RefreshCw className="h-3.5 w-3.5 text-[#C4B5FD]" />
              Update available — refresh to load the latest version of MyMoney.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateServiceWorker(true)}
                className="rounded-lg bg-[#6355B5] px-3 py-1 font-semibold text-white transition duration-150 hover:bg-[#5346A0]"
              >
                Refresh
              </button>
              <button
                type="button"
                onClick={() => setNeedRefresh(false)}
                className="rounded-lg px-2 py-1 text-[#CBD5E1] hover:text-white"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clean, slightly tinted header */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-[#F9FAFC]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#253141] text-white">
              <Wallet className="h-4 w-4 text-[#C4B5FD]" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-[#253141] sm:text-lg">
                MyMoney
              </span>
              {meta.userName ? (
                <span className="hidden sm:inline-block ml-2 text-xs font-medium text-[#64748B]">
                  · {meta.userName}
                </span>
              ) : (
                <span className="hidden sm:inline-block ml-2 text-xs font-medium text-[#64748B]">
                  Personal Finance
                </span>
              )}
            </div>
          </div>

          {/* Dashboard Switcher (lavender active tab) */}
          <nav className="flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white p-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-semibold transition duration-150 sm:text-sm ${
                    isActive
                      ? 'bg-[#EFEBFD] text-[#6355B5]'
                      : 'text-[#64748B] hover:bg-[#F4F6F8] hover:text-[#253141]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Controls: Install, Backup, Settings */}
          <div className="flex items-center gap-2">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="mm-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
              >
                <Smartphone className="h-4 w-4" />
                <span>Install app</span>
              </button>
            )}

            <button
              type="button"
              onClick={exportBackup}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#253141] transition duration-150 hover:border-[#6355B5]/40 hover:bg-[#EFEBFD]/50"
              title={`Export JSON backup (Last backup: ${lastBackupLabel})`}
            >
              <Download className="h-4 w-4 text-[#6355B5]" />
              <span className="hidden md:inline">Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handleImportClick}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#253141] transition duration-150 hover:border-[#6355B5]/40 hover:bg-[#EFEBFD]/50"
              title="Import JSON backup"
            >
              <Upload className="h-4 w-4 text-[#6355B5]" />
              <span className="hidden md:inline">Import JSON</span>
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-white p-1.5 text-[#64748B] transition duration-150 hover:border-[#6355B5]/40 hover:bg-[#EFEBFD]/50 hover:text-[#6355B5]"
              title="Settings & Data Safety"
              aria-label="Settings"
            >
              <Settings className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="inline-flex items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-white p-1.5 text-[#64748B] transition duration-150 hover:border-[#6355B5]/40 hover:bg-[#EFEBFD]/50 hover:text-[#6355B5]"
              title="About MyMoney"
              aria-label="About"
            >
              <Info className="h-4 w-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        {/* Status / Backup Message */}
        {backupMsg.text && (
          <div
            className={`border-t px-4 py-1.5 text-center text-xs font-medium ${
              backupMsg.isError
                ? 'border-[#FECDD3] bg-[#FFF5F6] text-[#BE123C]'
                : 'border-[#DDD6FE] bg-[#EFEBFD] text-[#6355B5]'
            }`}
          >
            {backupMsg.text}
          </div>
        )}
      </header>

      {/* Gentle >30-day backup reminder */}
      {isBackupOverdue && (
        <div className="border-b border-[#FDE68A] bg-[#FEF3C7]/70 px-4 py-2 text-xs text-[#92400E]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-medium">
              <AlertCircle className="h-4 w-4 shrink-0" />
              It has been over 30 days since your last backup (Last backup: {lastBackupLabel}). Export a JSON backup to keep your data safe.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={exportBackup}
                className="rounded-lg bg-[#92400E] px-2.5 py-1 font-semibold text-white hover:bg-[#78350F]"
              >
                Export now
              </button>
              <button
                type="button"
                onClick={() => setReminderDismissed(true)}
                className="px-2 py-1 text-[#92400E] hover:underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {activeTab === 'tracker' && (
          <TrackerPage
            selectedMonth={selectedMonth}
            onMonthChange={setSelectedMonth}
            onOpenSavingsPage={() => setActiveTab('savings')}
          />
        )}
        {activeTab === 'savings' && (
          <SavingsPage selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
        )}
        {activeTab === 'report' && (
          <ReportPage selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
        )}
      </main>

      <footer className="border-t border-[#E2E8F0] bg-[#F9FAFC] py-4 px-4 text-center text-xs text-[#64748B]">
        <span>MyMoney · Offline-first personal finance tracker · Stored locally on this device</span>
        <span className="mx-2">·</span>
        <span>Last backup: {lastBackupLabel}</span>
        <span className="mx-2">·</span>
        <button
          type="button"
          onClick={() => setAboutOpen(true)}
          className="font-medium text-[#6355B5] hover:underline"
        >
          About
        </button>
      </footer>

      {/* First-run Welcome & Setup Modal */}
      <WelcomeSetupModal onImportBackupClick={handleImportClick} />

      {/* Settings & Reset Modal */}
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      {/* About Modal */}
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />

      {/* Confirmation before overwriting data on JSON Import */}
      <ConfirmDialog
        open={Boolean(pendingImport)}
        title="Overwrite Existing Data?"
        message="Importing this JSON backup will replace all current expenses, income, savings, and categories on this device. Continue?"
        onConfirm={handleConfirmImport}
        onCancel={() => setPendingImport(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <MoneyProvider>
      <AppShell />
    </MoneyProvider>
  );
}
