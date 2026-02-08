
import React from 'react';
import { 
  Copy, ExternalLink, ShieldCheck, User, 
  CheckCircle2, Lock, Hash 
} from 'lucide-react';
import { Account, CopiedState, CopiedType } from '../types';

interface AccountCardProps {
  account: Account;
  copiedState: CopiedState;
  onCopy: (text: string, type: CopiedType, id: number) => void;
  onLaunch: (account: Account) => void;
}

const AccountCard: React.FC<AccountCardProps> = ({ 
  account, 
  copiedState, 
  onCopy, 
  onLaunch 
}) => {
  const isCopied = (type: CopiedType) => 
    copiedState.type === type && copiedState.accountId === account.id;

  const CopyIndicator = ({ type, colorClass }: { type: CopiedType, colorClass: string }) => (
    <div className={`p-2 rounded-lg transition-all duration-300 ${
      isCopied(type) 
        ? 'bg-emerald-500 scale-110 shadow-lg shadow-emerald-500/30' 
        : `bg-slate-800 text-slate-400 group-hover/item:${colorClass} group-hover/item:bg-slate-700`
    }`}>
      {isCopied(type) ? <CheckCircle2 size={16} className="text-white" /> : <Copy size={16} />}
    </div>
  );

  return (
    <div className="group relative bg-slate-900/40 hover:bg-slate-900/80 border border-white/5 hover:border-indigo-500/40 rounded-3xl p-6 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-indigo-500/10 overflow-hidden">
      {/* Serial Badge */}
      <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 bg-white/5 rounded-full border border-white/10 group-hover:bg-indigo-600 group-hover:border-indigo-400 transition-colors">
        <Hash size={10} className="text-slate-500 group-hover:text-white" />
        <span className="text-[10px] font-bold text-slate-400 group-hover:text-white uppercase tracking-tighter">
           SI: {account.serial}
        </span>
      </div>

      <div className="space-y-4 mt-2">
        {/* UID Section */}
        <div 
          onClick={() => onCopy(account.uid, 'uid', account.id)}
          className="p-4 bg-slate-950/40 rounded-2xl border border-white/5 cursor-pointer hover:border-indigo-500/30 transition-all flex items-center justify-between group/item"
        >
          <div className="space-y-0.5 overflow-hidden">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <User size={10} /> UID (1-Click)
            </span>
            <div className="text-sm font-mono font-bold text-indigo-100 truncate">{account.uid}</div>
          </div>
          <CopyIndicator type="uid" colorClass="text-indigo-400" />
        </div>

        {/* Password Section */}
        <div 
          onClick={() => onCopy(account.pass, 'pass', account.id)}
          className="p-4 bg-slate-950/40 rounded-2xl border border-white/5 cursor-pointer hover:border-amber-500/30 transition-all flex items-center justify-between group/item"
        >
          <div className="space-y-0.5 overflow-hidden">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <Lock size={10} /> PASSWORD (1-Click)
            </span>
            <div className="text-sm font-bold text-slate-200 truncate">{account.pass}</div>
          </div>
          <CopyIndicator type="pass" colorClass="text-amber-400" />
        </div>

        {/* 2FA Section */}
        <div 
          onClick={() => onCopy(account.twoFA, '2fa', account.id)}
          className="p-4 bg-slate-950/40 rounded-2xl border border-white/5 cursor-pointer hover:border-emerald-500/30 transition-all flex items-center justify-between group/item"
        >
          <div className="space-y-0.5 overflow-hidden">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <ShieldCheck size={10} /> 2FA (1-Click)
            </span>
            <div className="text-[11px] font-mono font-bold text-emerald-400 truncate tracking-tight">{account.twoFA}</div>
          </div>
          <CopyIndicator type="2fa" colorClass="text-emerald-400" />
        </div>

        <button 
          onClick={() => onLaunch(account)}
          className="w-full py-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-indigo-900/40 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group/btn"
        >
          Secure Launch <ExternalLink size={14} className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};

export default AccountCard;
