import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, CheckCircle2, XCircle, AlertTriangle, ArrowRight, ArrowLeft, Building, Mail, MapPin } from 'lucide-react';
import { CallSession, RgpdValidationState } from '../../types/flow';

interface CallValidationRGPDProps {
  session: CallSession;
  onValidate: (isValid: boolean, details: Partial<RgpdValidationState>) => void;
  onBackToGreeting: () => void;
  onContinueToAreas: () => void;
  onTerminateCall: () => void;
}

export const CallValidationRGPD: React.FC<CallValidationRGPDProps> = ({
  session,
  onValidate,
  onBackToGreeting,
  onContinueToAreas,
  onTerminateCall,
}) => {
  const [nifChecked, setNifChecked] = useState(session.rgpd.nifValidated || false);
  const [birthChecked, setBirthChecked] = useState(session.rgpd.birthDateValidated || false);
  const [ccChecked, setCcChecked] = useState(session.rgpd.citizenCardValidated || false);
  const [addressChecked, setAddressChecked] = useState(session.rgpd.addressValidated || false);
  const [notes, setNotes] = useState(session.rgpd.validationNotes || '');

  // Validation decision status
  const currentStatus = session.rgpd.status;

  const handleSimValidated = () => {
    onValidate(true, {
      status: 'validated',
      nifValidated: nifChecked,
      birthDateValidated: birthChecked,
      citizenCardValidated: ccChecked,
      addressValidated: addressChecked,
      validationNotes: notes,
    });
  };

  const handleNaoFailed = () => {
    onValidate(false, {
      status: 'failed',
      nifValidated: nifChecked,
      birthDateValidated: birthChecked,
      citizenCardValidated: ccChecked,
      addressValidated: addressChecked,
      validationNotes: notes,
      failedReason: 'Munícipe não forneceu os dados de identificação obrigatórios exigidos pelo RGPD/RJPD.',
    });
  };

  return (
    <div id="rgpd-validation-step" className="max-w-4xl mx-auto space-y-4">
      {/* Step Header */}
      <div className="bg-white rounded-xl p-5 shadow-xs border border-slate-200">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 block">
              Fase 2: Validação de Segurança
            </span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              VALIDAÇÃO DA CHAMADA (RGPD / RJPD)
            </h2>
          </div>

          <button
            type="button"
            onClick={onBackToGreeting}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar ao Acolhimento</span>
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-600 leading-relaxed">
          De acordo com o protocolo institucional de segurança de dados (RGPD), confirme os elementos de identificação do titular antes de fornecer informações sobre rendas, dívidas, dados pessoais ou processos contratuais.
        </p>

        {/* Checklist: O QUE SOLICITAR */}
        <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-2.5 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#00828A]" />
            Elementos de Identificação a Confirmar:
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#00828A] cursor-pointer transition-all">
              <input
                type="checkbox"
                id="check-rgpd-nif"
                checked={nifChecked}
                onChange={(e) => setNifChecked(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-[#00828A] focus:ring-[#00828A]"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-800 block">NIF</span>
                <span className="text-slate-500 text-[11px]">Número de Identificação Fiscal</span>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#00828A] cursor-pointer transition-all">
              <input
                type="checkbox"
                id="check-rgpd-birth"
                checked={birthChecked}
                onChange={(e) => setBirthChecked(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-[#00828A] focus:ring-[#00828A]"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-800 block">Data de Nascimento</span>
                <span className="text-slate-500 text-[11px]">Dia / Mês / Ano do titular</span>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#00828A] cursor-pointer transition-all">
              <input
                type="checkbox"
                id="check-rgpd-cc"
                checked={ccChecked}
                onChange={(e) => setCcChecked(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-[#00828A] focus:ring-[#00828A]"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-800 block">Cartão de Cidadão / BI</span>
                <span className="text-slate-500 text-[11px]">Ou Título de Residência</span>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#00828A] cursor-pointer transition-all">
              <input
                type="checkbox"
                id="check-rgpd-address"
                checked={addressChecked}
                onChange={(e) => setAddressChecked(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-[#00828A] focus:ring-[#00828A]"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-800 block">Morada Completa e Fração</span>
                <span className="text-slate-500 text-[11px]">Confirmação da habitação municipal</span>
              </div>
            </label>
          </div>
        </div>

        {/* DECISÃO DE VALIDAÇÃO */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="text-center mb-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Decisão Operacional Obrigatória</span>
            <h3 className="text-base font-black text-slate-900">A CHAMADA FOI VALIDADA COM SUCESSO?</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
            {/* SIM */}
            <button
              type="button"
              id="btn-rgpd-sim"
              onClick={handleSimValidated}
              className={`p-3.5 rounded-xl border-2 flex items-center justify-center gap-3 transition-all cursor-pointer ${
                currentStatus === 'validated'
                  ? 'bg-[#f4f9eb] border-[#8CB82A] text-[#557218] shadow-xs'
                  : 'bg-white border-slate-200 hover:border-[#8CB82A] text-slate-800 hover:bg-[#f4f9eb]'
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-[#8CB82A] text-white flex items-center justify-center font-bold shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="text-sm font-black block text-slate-900">SIM (VALIDADA)</span>
                <span className="text-[11px] text-slate-500">Dados confirmados</span>
              </div>
            </button>

            {/* NÃO */}
            <button
              type="button"
              id="btn-rgpd-nao"
              onClick={handleNaoFailed}
              className={`p-3.5 rounded-xl border-2 flex items-center justify-center gap-3 transition-all cursor-pointer ${
                currentStatus === 'failed'
                  ? 'bg-rose-50 border-rose-500 text-rose-800 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-rose-400 text-slate-800 hover:bg-rose-50'
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center font-bold shrink-0">
                <XCircle className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="text-sm font-black block text-slate-900">NÃO (NÃO VALIDADA)</span>
                <span className="text-[11px] text-slate-500">Identidade não confirmada</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* SE SIM: SUCCESS STATE */}
      {currentStatus === 'validated' && (
        <div id="rgpd-status-validated" className="bg-[#f4f9eb] border border-[#8CB82A] rounded-xl p-5 shadow-xs animate-in fade-in duration-150">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-full bg-[#8CB82A] text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-black text-[#445b13]">Validação RGPD Concluída com Sucesso</h3>
              <p className="text-xs text-[#557218] mt-0.5">
                A identidade do munícipe foi confirmada. O catálogo completo de procedimentos está desbloqueado.
              </p>
              <div className="mt-3">
                <button
                  type="button"
                  id="btn-continue-to-areas"
                  onClick={onContinueToAreas}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E3067A] hover:bg-[#c40467] text-white font-bold text-xs shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  <span>SELECIONAR TEMA DO CONTACTO</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SE NÃO: INSTITUTIONAL BLOCK */}
      {currentStatus === 'failed' && (
        <div id="rgpd-status-blocked" className="bg-rose-50 border border-rose-300 rounded-xl p-5 shadow-xs animate-in fade-in duration-150 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-rose-600 block">
                Procedimento Obrigatório de Segurança
              </span>
              <h3 className="text-base md:text-lg font-black text-rose-950">
                VALIDAÇÃO NÃO CONCLUÍDA
              </h3>
              <p className="text-xs text-rose-800 mt-1 leading-relaxed">
                A identidade do munícipe não pôde ser confirmada nos termos do Regulamento Geral sobre a Proteção de Dados (RGPD / RJPD). O operador <strong className="font-bold underline">não pode aceder nem transmitir dados confidenciais</strong> (extratos, rendas, saldos devedores, acordos de pagamento ou processos contratuais individuais).
              </p>
            </div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-rose-200 space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              Instrução Institucional Obrigatória a Transmitir ao Munícipe:
            </h4>
            <div className="p-3 bg-slate-50 rounded-lg border-l-4 border-rose-600 text-xs text-slate-800 italic leading-relaxed">
              "Para a sua segurança e em estrito cumprimento da proteção de dados, não é permitido aceder a dados contratuais sem a validação dos elementos de identificação. Para tratar deste assunto com acesso ao processo, deverá recorrer a um dos canais institucionais oficiais da GEBALIS."
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-700 pt-1">
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <Building className="w-4 h-4 text-[#00828A] shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold text-slate-900 block text-xs">Gabinete de Intervenção Local (GIL)</strong>
                  <span className="text-[11px] text-slate-600">Atendimento presencial no respetivo bairro municipal (apresentar documento de identificação original).</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <Mail className="w-4 h-4 text-[#00828A] shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold text-slate-900 block text-xs">Correio Eletrónico Institucional</strong>
                  <span className="font-mono font-bold text-[#00828A] text-xs block">gebalis@gebalis.pt</span>
                  <span className="text-[10px] text-slate-500">Envio de pedido formal com documento de identificação em anexo.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons strictly required: VOLTAR and TERMINAR ATENDIMENTO */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-rose-200">
            <button
              type="button"
              id="btn-rgpd-voltar"
              onClick={onBackToGreeting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-bold transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>← VOLTAR</span>
            </button>

            <button
              type="button"
              id="btn-rgpd-terminar-atendimento"
              onClick={onTerminateCall}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>TERMINAR ATENDIMENTO</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

