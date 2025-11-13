import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MappedParameter, DictionaryRule, SupplierProduct } from '../types';
import { getInitialMappings } from '../utils/mapper';
import { DICTIONARY_RULES, SUPPLIER_PRODUCT } from '../data/mockData';
import { ParameterRow } from './ParameterRow';
import { SaveIcon, RefreshCwIcon } from './icons';

const CREATE_NEW_PARAMETER_KEY = '__CREATE_NEW__';
const CREATE_NEW_VALUE_KEY = '__CREATE_NEW_VALUE__';

export const ParameterMappingDialog: React.FC = () => {
  const [product, setProduct] = useState<SupplierProduct>(SUPPLIER_PRODUCT);
  const [dictionary, setDictionary] = useState<DictionaryRule[]>(DICTIONARY_RULES);
  const [mappedParams, setMappedParams] = useState<MappedParameter[]>([]);

  useEffect(() => {
    const initial = getInitialMappings(product, dictionary);
    setMappedParams(initial);
  }, [product, dictionary]);

  const handleParamChange = (id: string, newDictionaryKey: string | null) => {
    setMappedParams(prev => prev.map(p => {
      if (p.id === id) {
        const rule = dictionary.find(r => r.parameter === newDictionaryKey);
        const isEnum = rule?.fieldType === 'enum';
        
        return {
          ...p,
          dictionaryKey: newDictionaryKey,
          status: newDictionaryKey ? 'manual' : 'unmatched',
          // Reset normalized value if it's an enum or if key is cleared
          normalizedValue: isEnum ? (rule.allowedValues?.split(';')[0].trim() ?? '') : (newDictionaryKey ? p.normalizedValue : null),
        };
      }
      return p;
    }));
  };

  const handleValueChange = (id: string, newValue: string | null) => {
    setMappedParams(prev => prev.map(p => p.id === id ? { ...p, normalizedValue: newValue, status: 'manual' } : p));
  };
  
  const handleCreateNewParameter = (supplierKey: string) => {
    const newParamName = prompt(`Введите название нового параметра в Справочнике (на основе "${supplierKey}"):`);
    if (newParamName && newParamName.trim() !== "") {
      const newParamKey = `Параметр: ${newParamName.trim()}`;
      if (dictionary.some(d => d.parameter === newParamKey)) {
        alert("Параметр с таким названием уже существует.");
        return;
      }
      
      const newRule: DictionaryRule = {
        parameter: newParamKey,
        fieldType: 'формат',
        allowedValues: null,
        isRequired: false,
        synonyms: [supplierKey],
        description: `Новый параметр, созданный для "${supplierKey}"`,
      };
      
      setDictionary(prev => [...prev, newRule]);
      
      const paramToUpdate = mappedParams.find(p => p.supplierKey === supplierKey);
      if (paramToUpdate) {
        handleParamChange(paramToUpdate.id, newParamKey);
      }
    }
  };

  const handleCreateNewEnumValue = (paramId: string) => {
    const param = mappedParams.find(p => p.id === paramId);
    if (!param || !param.dictionaryKey) return;

    const newEnumValue = prompt(`Введите новое допустимое значение для параметра "${param.dictionaryKey}":`);
    if (newEnumValue && newEnumValue.trim() !== "") {
        setDictionary(prevDict => prevDict.map(rule => {
            if (rule.parameter === param.dictionaryKey) {
                const updatedValues = rule.allowedValues 
                    ? `${rule.allowedValues};${newEnumValue.trim()}`
                    : newEnumValue.trim();
                return { ...rule, allowedValues: updatedValues };
            }
            return rule;
        }));
        handleValueChange(paramId, newEnumValue.trim());
    }
  };

  const handleReProcess = () => {
    if (!confirm("Это действие перезапустит автоматическое сопоставление для всех несопоставленных полей. Ваши ручные изменения будут сохранены. Продолжить?")) {
        return;
    }
    const newMappings = getInitialMappings(product, dictionary);
    setMappedParams(prevParams => {
        const manualParams = new Map(
            prevParams
                .filter(p => p.status === 'manual')
                .map(p => [p.supplierKey, p])
        );

        return newMappings.map(newMapping => {
            if (manualParams.has(newMapping.supplierKey)) {
                return manualParams.get(newMapping.supplierKey)!;
            }
            return newMapping;
        });
    });
  };

  const [matched, unmatched] = useMemo(() => {
    const matched = mappedParams.filter(p => p.status === 'matched' || p.status === 'manual');
    const unmatched = mappedParams.filter(p => p.status === 'unmatched');
    return [matched, unmatched];
  }, [mappedParams]);
  
  const handleSaveChanges = () => {
    const normalizedCharacteristics: Record<string, string> = {};
    mappedParams.forEach(p => {
        if (p.dictionaryKey && p.normalizedValue) {
            const cleanKey = p.dictionaryKey.replace(/^Параметр: /, '');
            normalizedCharacteristics[cleanKey] = p.normalizedValue;
        }
    });
    console.log("Сохраненные нормализованные характеристики:", normalizedCharacteristics);
    alert("Сохранено! Проверьте консоль, чтобы увидеть нормализованный JSON объект.");
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-2xl p-6 border border-gray-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
            <h2 className="text-2xl font-semibold text-white">Сопоставление параметров для: <span className="text-sky-400">{product.name}</span></h2>
            <p className="text-gray-400 mt-1">Проверьте автоматические сопоставления и назначьте оставшиеся параметры.</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            onClick={handleReProcess}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-md font-semibold hover:bg-sky-500 transition-all duration-200"
          >
            <RefreshCwIcon className="h-5 w-5" />
            <span>Обновить сопоставления</span>
          </button>
          <button
            onClick={handleSaveChanges}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-md font-semibold hover:bg-emerald-500 transition-all duration-200"
          >
            <SaveIcon className="h-5 w-5" />
            <span>Сохранить изменения</span>
          </button>
        </div>
      </div>
      
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold text-gray-200 border-b-2 border-emerald-500 pb-2 mb-4">Сопоставленные параметры ({matched.length})</h3>
          <div className="space-y-3">
            {matched.length > 0 ? matched.map(param => (
              <ParameterRow 
                key={param.id}
                param={param}
                dictionaryRules={dictionary}
                onCreateNewParameter={handleCreateNewParameter}
                onCreateNewEnumValue={handleCreateNewEnumValue}
                onParamChange={handleParamChange}
                onValueChange={handleValueChange}
                createParamKey={CREATE_NEW_PARAMETER_KEY}
                createValueKey={CREATE_NEW_VALUE_KEY}
              />
            )) : <p className="text-gray-500 italic">Еще ни один параметр не сопоставлен.</p>}
          </div>
        </div>

        <div>
          <h3 className="text-xl font-semibold text-gray-200 border-b-2 border-rose-500 pb-2 mb-4">Несопоставленные параметры ({unmatched.length})</h3>
           <div className="space-y-3">
             {unmatched.length > 0 ? unmatched.map(param => (
              <ParameterRow 
                key={param.id}
                param={param}
                dictionaryRules={dictionary}
                onCreateNewParameter={handleCreateNewParameter}
                onCreateNewEnumValue={handleCreateNewEnumValue}
                onParamChange={handleParamChange}
                onValueChange={handleValueChange}
                createParamKey={CREATE_NEW_PARAMETER_KEY}
                createValueKey={CREATE_NEW_VALUE_KEY}
              />
            )) : <p className="text-gray-500 italic">Все параметры сопоставлены!</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
