import React, { useMemo } from 'react';
import { MappedParameter, DictionaryRule } from '../types';
import { ChevronRightIcon, CheckCircle2Icon } from './icons';
import { AutocompleteCombobox } from './AutocompleteCombobox';

interface ParameterRowProps {
  param: MappedParameter;
  dictionaryRules: DictionaryRule[];
  onParamChange: (id: string, newDictionaryKey: string | null) => void;
  onValueChange: (id: string, newValue: string | null) => void;
  onCreateNewParameter: (supplierKey: string) => void;
  onCreateNewEnumValue: (paramId: string) => void;
  createParamKey: string;
  createValueKey: string;
}

const statusStyles = {
    matched: {
        borderColor: 'border-emerald-500',
        bgColor: 'bg-emerald-900/30',
        icon: <CheckCircle2Icon className="h-5 w-5 text-emerald-400" />
    },
    manual: {
        borderColor: 'border-sky-500',
        bgColor: 'bg-sky-900/30',
        icon: <CheckCircle2Icon className="h-5 w-5 text-sky-400" />
    },
    unmatched: {
        borderColor: 'border-rose-500',
        bgColor: 'bg-rose-900/30',
        icon: null
    },
};

export const ParameterRow: React.FC<ParameterRowProps> = ({
  param,
  dictionaryRules,
  onParamChange,
  onValueChange,
  onCreateNewParameter,
  onCreateNewEnumValue,
  createParamKey,
  createValueKey,
}) => {
  const currentRule = dictionaryRules.find(r => r.parameter === param.dictionaryKey);
  const styles = statusStyles[param.status] || statusStyles.unmatched;

  const dictionaryOptions = useMemo(() => 
    dictionaryRules.map(rule => ({
        value: rule.parameter,
        label: rule.parameter.replace(/^Параметр: /, '')
    })), [dictionaryRules]
  );

  const renderValueInput = () => {
    if (!param.dictionaryKey || !currentRule) return <div className="h-10"></div>;

    if (currentRule.fieldType === 'enum' && currentRule.allowedValues) {
      const enumOptions = currentRule.allowedValues.split(';').map(v => ({
          value: v.trim(),
          label: v.trim(),
      }));
      return (
        <AutocompleteCombobox
          options={enumOptions}
          value={param.normalizedValue}
          onChange={(newValue) => onValueChange(param.id, newValue)}
          placeholder="Выберите или введите значение..."
          createAction={{
              value: createValueKey,
              label: '+ Добавить новое значение...',
              onSelect: () => onCreateNewEnumValue(param.id),
          }}
        />
      );
    }

    return (
      <input
        type="text"
        value={param.normalizedValue || ''}
        onChange={(e) => onValueChange(param.id, e.target.value)}
        placeholder="Введите нормализованное значение"
        className="w-full h-10 px-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
      />
    );
  };
  
  return (
    <div className={`grid grid-cols-1 md:grid-cols-12 gap-4 items-center p-3 rounded-lg border-l-4 ${styles.borderColor} ${styles.bgColor}`}>
        {/* Supplier Parameter */}
        <div className="md:col-span-5 flex items-start gap-3">
             <div className="flex-shrink-0 mt-1">{styles.icon}</div>
             <div>
                <p className="font-semibold text-gray-200">{param.supplierKey}</p>
                <p className="text-sm text-gray-400 bg-gray-700/50 px-2 py-0.5 rounded inline-block mt-1">{param.supplierValue}</p>
             </div>
        </div>
      
        <div className="hidden md:flex justify-center items-center md:col-span-1">
            <ChevronRightIcon className="h-6 w-6 text-gray-500"/>
        </div>

        {/* Dictionary Parameter */}
        <div className="md:col-span-3">
            <AutocompleteCombobox
              options={dictionaryOptions}
              value={param.dictionaryKey}
              onChange={(newValue) => onParamChange(param.id, newValue)}
              placeholder="Поиск параметров..."
              createAction={param.status !== 'matched' ? {
                  value: createParamKey,
                  label: '+ Создать новый параметр...',
                  onSelect: () => onCreateNewParameter(param.supplierKey),
              } : undefined}
            />
        </div>
        
        {/* Normalized Value */}
        <div className="md:col-span-3">
            {renderValueInput()}
        </div>
    </div>
  );
};
