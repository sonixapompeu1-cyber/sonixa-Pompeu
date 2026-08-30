import React, { useState, useEffect } from 'react';
import {
  Phone,
  RotateCcw,
  GraduationCap,
  Settings,
  Sparkles,
  Search,
  Clock,
  User,
  ShieldCheck,
  AlertCircle,
  Headphones,
  FlaskConical,
  Layers,
  Compass,
} from 'lucide-react';
import { GebalisLogo } from './Common/GebalisLogo';
import { CallSession } from '../types/flow';

export type AppViewMode = 'operation' | 'training' | 'testing' | 'dashboard';

interface HeaderProps {
  session: CallSession;
  currentMode: AppViewMode;
  onChangeMode: (mode: AppViewMode) => void;
  onNewCall: () => void;
  onOpenFlowManager: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  session,
  currentMode,
  onChangeMode,
  onNewCall,
  onOpenFlowManager,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Call timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleConfirmReset = () => {
    setShowConfirmModal(false);
    setSeconds(0);
    onChangeMode('operation');
    onNewCall();
  };

  return (
    <>
      <header id="main-header" className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-3 sm:px-6 shrink-0 z-40 sticky top-0">
        {/* Brand Logo & App Title */}
        <div className="flex items-center gap-3 md:gap-5">
          <GebalisLogo size="md" />

          {/* Navigation Mode Switcher */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-black">
            <button
              type="button"
              onClick={() => onChangeMode('operation')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                currentMode === 'operation'
                  ? 'bg-white text-[#00828A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-[#00828A]" />
              <span>GPS de Decisão</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeMode('testing')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                currentMode === 'testing'
                  ? 'bg-white text-[#00828A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5 text-[#8CB82A]" />
              <span>Testar Motor</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeMode('training')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                currentMode === 'training'
                  ? 'bg-white text-[#E3067A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Modo Formação</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeMode('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                currentMode === 'dashboard'
                  ? 'bg-white text-[#00828A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>137 Fluxos</span>
            </button>
          </nav>
        </div>

        {/* Right Tools & Call Status */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Operator Status Badge */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
            <User className="w-3.5 h-3.5 text-[#00828A]" />
            <span className="truncate max-w-[130px]">{session.operatorName || 'Operador'}</span>
          </div>

          {/* Active Call Timer Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-[#8CB82A]/40 text-xs font-mono font-bold text-[#445b13]">
            <span className="w-2 h-2 rounded-full bg-[#8CB82A] animate-pulse" />
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTimer(seconds)}</span>
          </div>

          {/* Mobile Mode Switcher Dropdown / Compact Buttons */}
          <div className="flex lg:hidden items-center gap-1">
            <button
              type="button"
              onClick={() => onChangeMode('operation')}
              className={`p-2 rounded-lg text-xs font-bold ${
                currentMode === 'operation' ? 'bg-[#00828A] text-white' : 'bg-slate-100 text-slate-700'
              }`}
              title="GPS de Decisão"
            >
              <Compass className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('testing')}
              className={`p-2 rounded-lg text-xs font-bold ${
                currentMode === 'testing' ? 'bg-[#00828A] text-white' : 'bg-slate-100 text-slate-700'
              }`}
              title="Testar Motor"
            >
              <FlaskConical className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('training')}
              className={`p-2 rounded-lg text-xs font-bold ${
                currentMode === 'training' ? 'bg-[#E3067A] text-white' : 'bg-slate-100 text-slate-700'
              }`}
              title="Modo Formação"
            >
              <GraduationCap className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('dashboard')}
              className={`p-2 rounded-lg text-xs font-bold ${
                currentMode === 'dashboard' ? 'bg-[#00828A] text-white' : 'bg-slate-100 text-slate-700'
              }`}
              title="137 Fluxos"
            >
              <Layers className="w-4 h-4" />
            </button>
          </div>

          {/* Flow Manager Button */}
          <button
            type="button"
            id="header-flow-manager-button"
            onClick={onOpenFlowManager}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Importar / Exportar / Auditoria JSON"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* New Call Action Button */}
          <button
            type="button"
            id="header-new-call-button"
            onClick={() => setShowConfirmModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#E3067A] hover:bg-[#c40467] text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">NOVO ATENDIMENTO</span>
          </button>
        </div>
      </header>

      {/* Reset Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">Iniciar Novo Atendimento?</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Tem a certeza de que pretende iniciar um novo atendimento? Esta ação irá reiniciar o percurso da chamada atual, a validação RGPD e os dados registados.
            </p>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                id="btn-confirm-restart"
                onClick={handleConfirmReset}
                className="px-5 py-2 rounded-lg bg-[#E3067A] hover:bg-[#c40467] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
              >
                Sim, Novo Atendimento
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

