import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  Users,
  AlertOctagon,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  Lock,
  Search,
  KeyRound,
  FileCheck2,
  Home,
  UserX,
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { CitizenIdentity, HouseholdMember } from '../../types/decisionTree';
import { SAMPLE_CITIZEN_RECORDS } from '../../data/visionDecisionTreeData';

interface IdentityValidationGateProps {
  onValidated: (identity: CitizenIdentity) => void;
  initialIdentity?: CitizenIdentity | null;
}

export const IdentityValidationGate: React.FC<IdentityValidationGateProps> = ({
  onValidated,
  initialIdentity,
}) => {
  const [nif, setNif] = useState(initialIdentity?.nif || '');
  const [birthDate, setBirthDate] = useState(initialIdentity?.birthDate || '');
  const [selectedCallerNif, setSelectedCallerNif] = useState<string>(initialIdentity?.selectedPersonNif || '');
  
  // Validation state machine: 'idle' | 'found_household' | 'blocked_not_found' | 'blocked_not_authorized' | 'success'
  const [stage, setStage] = useState<'idle' | 'found_household' | 'blocked_not_found' | 'blocked_not_authorized'>(
    'idle'
  );
  const [foundRecord, setFoundRecord] = useState<typeof SAMPLE_CITIZEN_RECORDS[string] | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // 1. Step 1: Validate NIF & Birth Date against database
  const handleVerifyIdentity = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const cleanNif = nif.trim();
    if (!cleanNif || cleanNif.length < 9) {
      setErrorMessage('Por favor, introduza um NIF válido de 9 dígitos.');
      return;
    }

    setErrorMessage('');
    const record = SAMPLE_CITIZEN_RECORDS[cleanNif];

    if (record) {
      // Check birthdate if provided
      if (birthDate && record.birthDate !== birthDate) {
        setErrorMessage('A data de nascimento indicada não coincide com os registos institucionais da GEBALIS.');
        setStage('blocked_not_found');
        return;
      }

      setFoundRecord(record);
      // Pre-select the titular as caller by default
      setSelectedCallerNif(record.nif);
      setStage('found_household');
    } else {
      // Allow custom on-the-fly realistic simulation for arbitrary NIFs
      if (/^\d{9}$/.test(cleanNif)) {
        const dynamicRecord = {
          isValidated: true,
          nif: cleanNif,
          birthDate: birthDate || '1980-01-01',
          fullName: `Munícipe Titular (NIF ${cleanNif})`,
          contractNumber: `CONT-GEB-2024-${cleanNif.slice(0, 4)}`,
          neighborhood: 'Bairro Municipal de Lisboa',
          address: 'Morada Municipal Registada, Lisboa',
          householdMembers: [
            {
              id: `hm-${cleanNif}-1`,
              name: `Munícipe Titular (NIF ${cleanNif})`,
              nif: cleanNif,
              relationship: 'Titular' as const,
              isAuthorizedRepresentative: true,
              birthDate: birthDate || '1980-01-01',
              notes: 'Titular registado no contrato de arrendamento',
            },
            {
              id: `hm-${cleanNif}-2`,
              name: 'Coabitante Declarado',
              nif: '299888777',
              relationship: 'Filho(a)' as const,
              isAuthorizedRepresentative: false,
              birthDate: '2009-06-15',
              notes: 'Membro do agregado sem poderes de representação',
            },
          ],
        };
        setFoundRecord(dynamicRecord);
        setSelectedCallerNif(cleanNif);
        setStage('found_household');
      } else {
        setErrorMessage('NIF não localizado nos registos municipais da GEBALIS.');
        setStage('blocked_not_found');
      }
    }
  };

  // 2. Step 2: Confirm Household Authorization
  const handleConfirmAuthorization = () => {
    if (!foundRecord) return;

    const caller = foundRecord.householdMembers.find((m) => m.nif === selectedCallerNif);

    if (!caller) {
      setErrorMessage('Por favor, selecione quem está ao telefone a solicitar o atendimento.');
      return;
    }

    if (!caller.isAuthorizedRepresentative) {
      setStage('blocked_not_authorized');
      return;
    }

    // Success! Build complete CitizenIdentity and dispatch
    const validatedIdentity: CitizenIdentity = {
      isValidated: true,
      nif: foundRecord.nif,
      birthDate: foundRecord.birthDate,
      fullName: foundRecord.fullName,
      contractNumber: foundRecord.contractNumber,
      neighborhood: foundRecord.neighborhood,
      address: foundRecord.address,
      householdMembers: foundRecord.householdMembers,
      selectedPersonNif: caller.nif,
      isAuthorizedToAct: true,
      validationTimestamp: new Date().toLocaleTimeString(),
    };

    onValidated(validatedIdentity);
  };

  // Quick preset loader for test scenarios
  const handleLoadPreset = (presetNif: string) => {
    const rec = SAMPLE_CITIZEN_RECORDS[presetNif];
    if (rec) {
      setNif(rec.nif);
      setBirthDate(rec.birthDate);
      setErrorMessage('');
      setFoundRecord(rec);
      setSelectedCallerNif(rec.nif);
      setStage('found_household');
    }
  };

  const handleResetToValidation = () => {
    setStage('idle');
    setErrorMessage('');
  };

  return (
    <div id="identity-validation-gate-container" className="max-w-3xl mx-auto w-full px-4 py-4">
      {/* 1. Header with Mandatory Security Badge */}
      <div className="text-center space-y-2 mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00828A]/10 border border-[#00828A]/20 text-[#00828A] text-xs font-black uppercase tracking-wider">
          <Lock className="w-3.5 h-3.5 text-[#00828A]" />
          <span>Ponto de Entrada Único • Validação Obrigatória</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Validação da Identidade e Agregado Familiar
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
          Conforme as normas da GEBALIS, nenhum atendimento ou percurso operacional pode ser iniciado sem a prévia validação de identidade e verificação da autorização no Agregado Familiar.
        </p>
      </div>

      {/* 2. STATE: BLOCKED - NOT FOUND */}
      {stage === 'blocked_not_found' && (
        <div className="bg-red-50/90 border-2 border-red-300 rounded-2xl p-7 text-center space-y-4 shadow-sm animate-in fade-in zoom-in-95 duration-200">
          <div className="w-14 h-14 rounded-full bg-red-100 border-2 border-red-200 flex items-center justify-center mx-auto text-red-600">
            <AlertOctagon className="w-8 h-8" />
          </div>
          
          <div className="space-y-1.5">
            <h2 className="text-xl font-black text-red-950">
              Identidade não validada.
            </h2>
            <p className="text-sm font-bold text-red-700 max-w-md mx-auto leading-snug">
              Não é possível prosseguir com o atendimento. Os dados fornecidos não foram localizados ou não coincidem com o cadastro.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              id="btn-correct-data-not-found"
              onClick={handleResetToValidation}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs shadow-sm transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Corrigir Dados / Voltar à Validação</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. STATE: BLOCKED - NOT AUTHORIZED IN HOUSEHOLD */}
      {stage === 'blocked_not_authorized' && (
        <div className="bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-7 text-center space-y-4 shadow-sm animate-in fade-in zoom-in-95 duration-200">
          <div className="w-14 h-14 rounded-full bg-amber-100 border-2 border-amber-200 flex items-center justify-center mx-auto text-amber-600">
            <UserX className="w-8 h-8" />
          </div>
          
          <div className="space-y-1.5">
            <h2 className="text-xl font-black text-amber-950">
              NÃO é possível prosseguir com o atendimento.
            </h2>
            <p className="text-sm font-bold text-amber-800 max-w-lg mx-auto leading-snug">
              A pessoa identificada não está autorizada para este atendimento no âmbito da composição do Agregado Familiar (RGPD e regras de titularidade contratual).
            </p>
          </div>

          <div className="p-3.5 bg-white/90 rounded-xl border border-amber-200 max-w-md mx-auto text-left text-xs space-y-1">
            <div className="font-black text-slate-800">Pessoa Selecionada ao Telefone:</div>
            <div className="text-slate-600">
              {foundRecord?.householdMembers.find((m) => m.nif === selectedCallerNif)?.name} —{' '}
              <strong className="text-red-600">Sem autorização de representação</strong>
            </div>
            <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
              Apenas o titular do contrato ou coabitantes autorizados podem solicitar alterações, acordos ou informações restritas.
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              id="btn-correct-caller-selection"
              onClick={() => setStage('found_household')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-sm transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Alterar Interlocutor / Corrigir</span>
            </button>

            <button
              type="button"
              onClick={handleResetToValidation}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
            >
              <span>Voltar ao Início da Validação</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. STATE: IDLE - NIF & BIRTH DATE ENTRY */}
      {stage === 'idle' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-6">
          <form onSubmit={handleVerifyIdentity} className="space-y-5">
            <div className="space-y-4">
              {/* NIF Input (Preferential) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="input-citizen-nif" className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#E3067A]" />
                    <span>NIF do Munícipe / Titular (Identificador Preferencial) *</span>
                  </label>
                  <span className="text-[11px] font-bold text-[#E3067A] bg-[#E3067A]/10 px-2 py-0.5 rounded">
                    Obrigatório
                  </span>
                </div>
                <input
                  id="input-citizen-nif"
                  type="text"
                  maxLength={9}
                  value={nif}
                  onChange={(e) => setNif(e.target.value.replace(/\D/g, ''))}
                  placeholder="Ex: 123456789 (9 dígitos)"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-base font-mono font-bold placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#00828A]/30 focus:border-[#00828A] transition-all"
                  autoFocus
                />
              </div>

              {/* Birth Date Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="input-citizen-birthdate" className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-[#00828A]" />
                    <span>Data de Nascimento (Confirmação RGPD)</span>
                  </label>
                  <span className="text-[11px] font-medium text-slate-400">
                    Opcional / Verificação Cruzada
                  </span>
                </div>
                <input
                  id="input-citizen-birthdate"
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-[#00828A]/30 focus:border-[#00828A] transition-all"
                />
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              id="btn-validate-identity-submit"
              disabled={!nif || nif.length < 9}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-black text-sm tracking-wide shadow-sm transition-all cursor-pointer ${
                nif && nif.length >= 9
                  ? 'bg-[#00828A] hover:bg-[#006e75] text-white hover:shadow-md active:scale-98'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Verificar Identidade no Cadastro</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Realistic Test Scenarios */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-[#E3067A]" />
              <span>Cenários de Teste Rápido (Demonstração Operacional):</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleLoadPreset('123456789')}
                className="p-2.5 rounded-xl border border-slate-200 hover:border-[#00828A] bg-slate-50 hover:bg-[#f0f9fa] text-left transition-all cursor-pointer group"
              >
                <span className="text-[11px] font-black text-slate-900 group-hover:text-[#00828A] block">
                  Maria Santos (Titular)
                </span>
                <span className="text-[10px] text-slate-500 block font-mono">
                  NIF: 123456789 • Válido ✓
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleLoadPreset('987654321')}
                className="p-2.5 rounded-xl border border-slate-200 hover:border-[#00828A] bg-slate-50 hover:bg-[#f0f9fa] text-left transition-all cursor-pointer group"
              >
                <span className="text-[11px] font-black text-slate-900 group-hover:text-[#00828A] block">
                  Joaquim Ribeiro (Titular)
                </span>
                <span className="text-[10px] text-slate-500 block font-mono">
                  NIF: 987654321 • Válido ✓
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleLoadPreset('501234567')}
                className="p-2.5 rounded-xl border border-slate-200 hover:border-[#E3067A] bg-slate-50 hover:bg-[#fdf2f7] text-left transition-all cursor-pointer group"
              >
                <span className="text-[11px] font-black text-slate-900 group-hover:text-[#E3067A] block">
                  Agregado com Terceiro
                </span>
                <span className="text-[10px] text-slate-500 block font-mono">
                  NIF: 501234567 • Testar Bloqueio
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. STATE: FOUND HOUSEHOLD - VERIFY COMPOSITION & AUTHORIZATION */}
      {stage === 'found_household' && foundRecord && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-6 animate-in fade-in duration-200">
          {/* Identified Contract Box */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#00828A] text-white text-[10px] font-black uppercase tracking-wider">
                  Contrato Localizado
                </span>
                <span className="text-xs font-mono font-bold text-slate-600">
                  {foundRecord.contractNumber}
                </span>
              </div>
              <span className="text-xs font-bold text-slate-500">
                {foundRecord.neighborhood}
              </span>
            </div>

            <div className="space-y-0.5">
              <h3 className="text-base font-black text-slate-900">
                {foundRecord.fullName}
              </h3>
              <p className="text-xs text-slate-600 flex items-center gap-1">
                <Home className="w-3 h-3 text-slate-400" />
                <span>{foundRecord.address}</span>
              </p>
            </div>
          </div>

          {/* Household Composition Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#00828A]" />
                <span>Composição do Agregado Familiar • Quem está ao telefone? *</span>
              </label>
              <span className="text-[11px] font-bold text-[#00828A]">
                Selecione o interlocutor ativo
              </span>
            </div>

            <div className="space-y-2">
              {foundRecord.householdMembers.map((member) => {
                const isSelected = selectedCallerNif === member.nif;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => setSelectedCallerNif(member.nif)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? member.isAuthorizedRepresentative
                          ? 'border-[#00828A] bg-[#edf7f8] ring-2 ring-[#00828A]/20'
                          : 'border-red-400 bg-red-50 ring-2 ring-red-300'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected
                          ? member.isAuthorizedRepresentative
                            ? 'border-[#00828A] bg-[#00828A] text-white'
                            : 'border-red-600 bg-red-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-900">
                            {member.name}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-slate-100 text-slate-700">
                            {member.relationship}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          NIF: {member.nif} {member.birthDate ? `• Nasc: ${member.birthDate}` : ''}
                        </div>
                        {member.notes && (
                          <div className="text-[10px] text-slate-500 mt-0.5 font-medium">
                            {member.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {member.isAuthorizedRepresentative ? (
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-[#8CB82A]/20 text-[#557218] border border-[#8CB82A]/30">
                          Autorizado ✓
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-red-100 text-red-700 border border-red-200">
                          Não Autorizado ✕
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleResetToValidation}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Pesquisar Outro NIF</span>
            </button>

            <button
              type="button"
              id="btn-confirm-authorization-and-proceed"
              onClick={handleConfirmAuthorization}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#00828A] hover:bg-[#006e75] text-white font-black text-xs sm:text-sm shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
            >
              <CheckCircle2 className="w-4 h-4 text-[#8CB82A]" />
              <span>Validar Autorização e Prosseguir</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
