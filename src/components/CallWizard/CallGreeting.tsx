import React, { useState } from 'react';
import { Phone, Copy, Check, User, MapPin, ArrowRight, ShieldCheck, HelpCircle, Volume2 } from 'lucide-react';
import { CallSession } from '../../types/flow';

interface CallGreetingProps {
  session: CallSession;
  onUpdateOperatorName: (name: string) => void;
  onAdvanceToRgpd: (citizenInfo: { name: string; address: string; phone?: string }) => void;
}

export const CallGreeting: React.FC<CallGreetingProps> = ({
  session,
  onUpdateOperatorName,
  onAdvanceToRgpd,
}) => {
  const [copied, setCopied] = useState(false);
  const [operatorName, setOperatorName] = useState(session.operatorName || 'Ana Silva');
  const [citizenName, setCitizenName] = useState('');
  const [citizenAddress, setCitizenAddress] = useState('');
  const [citizenPhone, setCitizenPhone] = useState('');

  // Determine Bom dia vs Boa tarde based on local hour
  const currentHour = new Date().getHours();
  const greetingTime = currentHour < 12 ? 'Bom dia' : 'Boa tarde';

  const officialScript = `Gebalis, ${greetingTime}, está a falar com ${operatorName || 'XXXX'}, em que posso ser útil? Tenho o gosto de estar a falar com? Pode-me indicar a sua morada?`;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(officialScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOperatorNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setOperatorName(newName);
    onUpdateOperatorName(newName);
  };

  const handleAdvance = (e: React.FormEvent) => {
    e.preventDefault();
    onAdvanceToRgpd({
      name: citizenName,
      address: citizenAddress,
      phone: citizenPhone,
    });
  };

  return (
    <div id="call-greeting-step" className="max-w-4xl mx-auto space-y-4">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-5 shadow-xs border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 block">
              Fase 1: Acolhimento
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              ATENDER O MUNÍCIPE
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold">Operador:</span>
            <input
              type="text"
              id="operator-name-input"
              value={operatorName}
              onChange={handleOperatorNameChange}
              placeholder="Ex: Carlos Santos"
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#E3067A]"
            />
          </div>
        </div>

        {/* Script Box */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wide">
              <Volume2 className="w-3.5 h-3.5 text-[#E3067A]" /> Frase Institucional Obrigatória
            </span>
            <button
              id="copy-script-button"
              type="button"
              onClick={handleCopyScript}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#E3067A] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#8CB82A]" />
                  <span className="text-[#8CB82A] font-bold">Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar Frase</span>
                </>
              )}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#edf7f8] border-l-4 border-[#00828A] text-slate-800 text-sm md:text-base font-medium leading-relaxed shadow-inner">
            "{officialScript}"
          </div>
        </div>
      </div>

      {/* Citizen Basic Identification Form */}
      <form onSubmit={handleAdvance} className="bg-white rounded-xl p-5 shadow-xs border border-slate-200 space-y-4">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-[#00828A]" />
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Registo Inicial de Identificação
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="citizen-name" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
              Nome do Munícipe / Interlocutor
            </label>
            <input
              type="text"
              id="citizen-name"
              value={citizenName}
              onChange={(e) => setCitizenName(e.target.value)}
              placeholder="Ex: Maria Antónia Ferreira"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#00828A] bg-slate-50/50"
            />
          </div>

          <div>
            <label htmlFor="citizen-address" className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
              Morada / Bairro / Fração
            </label>
            <input
              type="text"
              id="citizen-address"
              value={citizenAddress}
              onChange={(e) => setCitizenAddress(e.target.value)}
              placeholder="Ex: Bairro Padre Cruz, Lote 14, 2º Dto"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#00828A] bg-slate-50/50"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-[#8CB82A]" />
            <span>Passo seguinte obrigatório: Validação de segurança RGPD.</span>
          </div>

          <button
            type="submit"
            id="btn-advance-to-rgpd"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E3067A] hover:bg-[#c40467] text-white font-bold text-xs shadow-xs transition-all cursor-pointer active:scale-95"
          >
            <span>AVANÇAR PARA VALIDAÇÃO RGPD</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
};

