
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  Search, Settings, Plus, Trash2, 
  AlertCircle, Fingerprint, Briefcase, 
  UserCheck, X, FileText, Sparkles, Loader2,
  ChevronDown, Database
} from 'lucide-react';
import { Account, CopiedState, CopiedType } from './types';
import { APP_CONFIG, INITIAL_DATA } from './constants';
import AccountCard from './components/AccountCard';
import { parseBatchDataWithAI } from './services/gemini';

const App: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedState, setCopiedState] = useState<CopiedState>({ type: null, accountId: null });
  const [loginUrl, setLoginUrl] = useState(APP_CONFIG.DEFAULT_LOGIN_URL);
  const [showSettings, setShowSettings] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [rawInput, setRawInput] = useState('');
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  // Initial Load
  useEffect(() => {
    const saved = localStorage.getItem('bm_accounts');
    if (saved) {
      setAccounts(JSON.parse(saved));
    } else {
      parseAndSetData(INITIAL_DATA);
    }
  }, []);

  // Persist Data
  useEffect(() => {
    localStorage.setItem('bm_accounts', JSON.stringify(accounts));
  }, [accounts]);

  const parseAndSetData = (dataString: string, append: boolean = false) => {
    const lines = dataString.split('\n').filter(line => line.trim());
    const newAccounts: Account[] = lines.map((line, index) => {
      // Handle various separators
      const parts = line.split(/\t+| {2,}|\|/).map(p => p.trim());
      return {
        uid: parts[0] || 'N/A',
        pass: parts[1] || 'N/A',
        twoFA: parts[2] || 'N/A',
        id: Date.now() + Math.random() * 1000 + index,
        serial: 0,
        addedAt: Date.now()
      };
    });

    setAccounts(prev => {
      const base = append ? prev : [];
      const lastSerial = base.length > 0 ? base[base.length - 1].serial : 0;
      const formatted = newAccounts.map((acc, i) => ({
        ...acc,
        serial: lastSerial + i + 1
      }));
      return [...base, ...formatted];
    });
  };

  const handleAiProcessing = async () => {
    if (!rawInput.trim()) return;
    setIsAiProcessing(true);
    const parsed = await parseBatchDataWithAI(rawInput);
    if (parsed && Array.isArray(parsed)) {
      const dataString = parsed.map(p => `${p.uid}\t${p.pass}\t${p.twoFA}`).join('\n');
      parseAndSetData(dataString, true);
      setRawInput('');
      setShowUploadModal(false);
    } else {
      alert("AI was unable to parse the data format. Please try standard tab separation.");
    }
    setIsAiProcessing(false);
  };

  const filteredAccounts = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return accounts;
    return accounts.filter(acc => 
      acc.uid.toLowerCase().includes(term) || 
      acc.pass.toLowerCase().includes(term) ||
      acc.serial.toString() === term
    );
  }, [accounts, searchTerm]);

  const handleCopy = useCallback((text: string, type: CopiedType, id: number) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedState({ type, accountId: id });
      setTimeout(() => setCopiedState({ type: null, accountId: null }), 1500);
    });
  }, []);

  const handleLaunch = useCallback((account: Account) => {
    handleCopy(account.pass, 'pass', account.id);
    window.open(loginUrl, '_blank');
  }, [handleCopy, loginUrl]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result === 'string') {
        parseAndSetData(result, true);
        setShowUploadModal(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 selection:bg-indigo-500/30">
      {/* Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-600 rounded-full blur-[160px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-600 rounded-full blur-[160px] animate-pulse delay-700"></div>
      </div>

      {/* Top Banner */}
      <div className="relative z-50 bg-slate-900/80 backdrop-blur-md border-b border-white/5 py-2 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] sm:text-xs font-bold tracking-widest uppercase">
          <div className="flex items-center gap-2 text-indigo-400">
            <Briefcase size={14} className="animate-bounce" />
            <span>{APP_CONFIG.BRAND_NAME} {APP_CONFIG.VERSION}</span>
          </div>
          <div className="flex items-center gap-2 text-amber-400">
            <UserCheck size={14} />
            <span>OWNER: {APP_CONFIG.OWNER}</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-slate-900/60 backdrop-blur-xl border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4 group">
            <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-500/20 group-hover:rotate-6 transition-transform">
              <Fingerprint className="text-white w-6 h-6" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-black tracking-tight text-white leading-none">ELITE DASHBOARD</h1>
              <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1 mt-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                SYSTEMS ONLINE
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center bg-slate-800/50 border border-white/5 rounded-xl px-3 py-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mr-2">Loaded Assets</span>
              <span className="text-sm font-black text-indigo-400 font-mono">{accounts.length}</span>
            </div>
            <button 
              onClick={() => setShowUploadModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase transition-all shadow-lg shadow-indigo-900/40 active:scale-95"
            >
              <Plus size={16} /> <span className="hidden sm:inline">Inject Data</span>
            </button>
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2.5 rounded-xl border transition-all ${showSettings ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {/* Settings Box */}
        {showSettings && (
          <div className="mb-8 p-6 bg-slate-900/80 border border-white/10 rounded-3xl backdrop-blur-2xl animate-in slide-in-from-top-2 duration-300">
            <div className="flex flex-col md:flex-row gap-6 items-end">
              <div className="flex-grow space-y-2 w-full">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Global Redirect Target</label>
                <input 
                  type="text" 
                  value={loginUrl}
                  onChange={(e) => setLoginUrl(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-white/10 rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder="https://..."
                />
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <button 
                  onClick={() => { if(confirm('Erase all local database records?')) setAccounts([]); }}
                  className="flex-grow md:flex-initial px-6 py-3 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-500/20 rounded-xl text-xs font-bold uppercase transition-all"
                >
                  <Trash2 size={16} className="inline mr-2" /> Wipe DB
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="relative mb-12 group">
          <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
          </div>
          <input 
            type="text"
            placeholder="Search credentials, UID, or Serial ID..."
            className="block w-full pl-14 pr-6 py-5 bg-slate-900/40 border border-white/5 rounded-3xl focus:ring-4 focus:ring-indigo-500/10 focus:bg-slate-900 focus:border-indigo-500/50 outline-none transition-all text-lg font-bold placeholder:text-slate-600 shadow-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Grid */}
        {filteredAccounts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAccounts.map((acc) => (
              <AccountCard 
                key={acc.id}
                account={acc}
                copiedState={copiedState}
                onCopy={handleCopy}
                onLaunch={handleLaunch}
              />
            ))}
          </div>
        ) : (
          <div className="py-32 flex flex-col items-center text-center opacity-40">
            <Database size={64} className="text-slate-700 mb-6" />
            <h2 className="text-2xl font-bold text-slate-600 uppercase tracking-widest italic">Node Devoid of Data</h2>
            <p className="text-sm text-slate-500 mt-2 uppercase tracking-tighter">Please perform a data injection to populate the dashboard</p>
          </div>
        )}
      </main>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-slate-900 w-full max-w-2xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center p-6 border-b border-white/5">
              <div>
                <h3 className="text-xl font-black text-white tracking-tight uppercase">Data Integration Unit</h3>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Multi-vector Intake Active</p>
              </div>
              <button 
                onClick={() => setShowUploadModal(false)} 
                className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-xl hover:bg-rose-500 hover:text-white transition-all"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              {/* File Drop Area */}
              <div className="relative group p-8 border-2 border-dashed border-white/5 hover:border-indigo-500/50 rounded-2xl transition-all cursor-pointer bg-slate-950/40">
                <input type="file" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                <div className="text-center">
                  <FileText className="text-slate-600 group-hover:text-indigo-400 mx-auto mb-4" size={32} />
                  <p className="text-sm font-bold text-slate-300">Load Batch File</p>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest">TXT / CSV / LOG</p>
                </div>
              </div>

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-white/5"></div>
                <span className="mx-4 text-[10px] font-bold text-slate-600 uppercase tracking-[0.3em]">OR MANUAL STRING</span>
                <div className="flex-grow border-t border-white/5"></div>
              </div>

              <div className="relative">
                <textarea 
                  className="w-full h-40 p-5 bg-black/40 border border-white/5 rounded-2xl text-xs font-mono text-indigo-300 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-800"
                  placeholder="Paste raw account dump here..."
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                />
              </div>

              <div className="flex gap-3">
                <button 
                  disabled={!rawInput.trim() || isAiProcessing}
                  onClick={() => { parseAndSetData(rawInput, true); setRawInput(''); setShowUploadModal(false); }}
                  className="flex-grow py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold uppercase tracking-widest text-xs rounded-xl transition-all disabled:opacity-50"
                >
                  Fast Parse
                </button>
                <button 
                  disabled={!rawInput.trim() || isAiProcessing}
                  onClick={handleAiProcessing}
                  className="flex-grow py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase tracking-widest text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40 disabled:opacity-50"
                >
                  {isAiProcessing ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  AI Optimizer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Plus */}
      <button 
        onClick={() => setShowUploadModal(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-indigo-600 text-white rounded-2xl shadow-2xl flex items-center justify-center hover:scale-110 hover:-rotate-3 active:scale-90 transition-all z-50 shadow-indigo-600/40"
      >
        <Plus size={32} />
      </button>

      {/* Global Footer */}
      <footer className="text-center py-20 px-6 opacity-30">
        <div className="flex flex-col items-center gap-4">
          <div className="h-[1px] w-32 bg-slate-700"></div>
          <p className="text-[10px] font-black uppercase tracking-[0.6em]">AD TECH ECOSYSTEM • SECURED NODE</p>
          <div className="flex gap-4 text-[9px] font-bold text-slate-500 uppercase tracking-widest">
            <span>#{Math.floor(Math.random()*900+100)}-NET</span>
            <span>VERIFIED ENCRYPTION</span>
            <span>AES-512 CORE</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
