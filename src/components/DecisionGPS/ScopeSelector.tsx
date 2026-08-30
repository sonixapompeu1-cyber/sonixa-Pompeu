import React from 'react';
import {
  Building2,
  Receipt,
  CreditCard,
  Warehouse,
  Users,
  Scale,
  CalendarCheck,
  Home,
  Building,
  Compass,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  MapPin
} from 'lucide-react';
import { GrandezzaScope, CitizenIdentity } from '../../types/decisionTree';
import { GRANDEZZA_SCOPES } from '../../data/visionDecisionTreeData';

interface ScopeSelectorProps {
  identity: CitizenIdentity;
  onSelectScope: (scope: GrandezzaScope) => void;
  onChangeIdentity: () => void;
}

export const ScopeSelector: React.FC<ScopeSelectorProps> = ({
  identity,
  onSelectScope,
  onChangeIdentity,
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Building2':
        return <Building2 className="w-5 h-5" />;
      case 'Receipt':
        return <Receipt className="w-5 h-5" />;
      case 'CreditCard':
        return <CreditCard className="w-5 h-5" />;
      case 'Warehouse':
        return <Warehouse className="w-5 h-5" />;
      case 'Users':
        return <Users className="w-5 h-5" />;
      case 'Scale':
        return <Scale className="w-5 h-5" />;
      case 'CalendarCheck':
        return <CalendarCheck className="w-5 h-5" />;
      case 'Home':
        return <Home className="w-5 h-5" />;
      case 'Building':
        return <Building className="w-5 h-5" />;
      default:
        return <Compass className="w-5 h-5" />;
    }
  };

  const activeCaller = identity.householdMembers.find(
    (m) => m.nif === identity.selectedPersonNif
  );

  return (
    <div id="grandezza-scope-selector-root" className="max-w-5xl mx-auto w-full px-4 py-4 space-y-6">
      {/* 1. Validated Identity Confirmation Banner */}
      <div className="bg-[#edf7f8] rounded-2xl p-4 sm:p-5 border border-[#00828A]/30 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#8CB82A]/20 border border-[#8CB82A]/40 flex items-center justify-center text-[#557218] shrink-0">
            <CheckCircle2 className="w-6 h-6 text-[#8CB82A]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-[#00828A]">
                VALIDAÇÃO CONCLUÍDA ✓
              </span>
              <span className="text-[11px] font-bold px-2 py-0.2 rounded-full bg-[#8CB82A]/20 text-[#557218]">
                Autorizado no Agregado
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              {identity.fullName}{' '}
              {activeCaller && activeCaller.nif !== identity.nif && (
                <span className="text-xs font-medium text-slate-600">
                  (Interlocutor: {activeCaller.name} — {activeCaller.relationship})
                </span>
              )}
            </h3>
            <div className="text-xs text-slate-600 flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="font-mono font-bold">NIF: {identity.nif}</span>
              {identity.contractNumber && <span>• {identity.contractNumber}</span>}
              {identity.neighborhood && <span>• {identity.neighborhood}</span>}
            </div>
          </div>
        </div>

        <button
          type="button"
          id="btn-modify-validated-identity"
          onClick={onChangeIdentity}
          className="text-xs font-bold text-slate-600 hover:text-[#00828A] underline cursor-pointer"
        >
          Alterar Munícipe
        </button>
      </div>

      {/* 2. Grandezza Selection Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-black uppercase tracking-wider">
          <Compass className="w-3.5 h-3.5 text-[#E3067A]" />
          <span>Primeira Grande Decisão Operacional</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Escolha da Grandeza / Âmbito do Atendimento
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
          Selecione a categoria oficial do fluxograma que corresponde ao motivo principal da chamada. O sistema encaminhará imediatamente para o primeiro nó de decisão.
        </p>
      </div>

      {/* 3. Grid of Grandezza Scopes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        {GRANDEZZA_SCOPES.map((scope) => {
          return (
            <button
              key={scope.id}
              type="button"
              id={`btn-select-scope-${scope.id}`}
              onClick={() => onSelectScope(scope)}
              className="group p-5 rounded-2xl bg-white border border-slate-200 hover:border-[#00828A] shadow-xs hover:shadow-md transition-all duration-200 text-left flex items-start justify-between gap-4 cursor-pointer hover:bg-slate-50/70 relative overflow-hidden"
            >
              {/* Left Color Indicator Stripe */}
              <div
                className="absolute left-0 top-0 bottom-0 w-1.5 group-hover:w-2 transition-all"
                style={{ backgroundColor: scope.color }}
              />

              <div className="space-y-2 pl-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${scope.badgeBg} ${scope.badgeText}`}>
                    {scope.code}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">
                    {scope.flowCount} Fluxos Oficiais
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-black text-slate-900 group-hover:text-[#00828A] transition-colors leading-tight">
                    {scope.name}
                  </h3>
                  <p className="text-xs font-semibold text-slate-600 mt-0.5">
                    {scope.subtitle}
                  </p>
                </div>

                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                  {scope.description}
                </p>
              </div>

              {/* Icon & Arrow */}
              <div className="flex flex-col items-center justify-between shrink-0 self-stretch">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{
                    backgroundColor: `${scope.color}15`,
                    color: scope.color,
                  }}
                >
                  {getIcon(scope.iconName)}
                </div>

                <div className="w-6 h-6 rounded-full bg-slate-100 group-hover:bg-[#00828A] text-slate-400 group-hover:text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
