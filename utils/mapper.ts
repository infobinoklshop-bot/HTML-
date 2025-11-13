
import { MappedParameter, DictionaryRule, SupplierProduct } from '../types';

/**
 * Normalizes a supplier value based on a dictionary rule.
 * This is a simplified implementation. A real-world version would be more robust.
 */
const normalizeValue = (value: string, rule: DictionaryRule): string => {
  // Extract numbers from strings like "40 мм", "7x", "8,9°" -> "40", "7", "8.9"
  const numericMatch = value.replace(',', '.').match(/[-+]?([0-9]*\.[0-9]+|[0-9]+)/);
  if (rule.fieldType === 'формат' || rule.fieldType === 'число') {
    if (numericMatch) return numericMatch[0];
  }
  
  if (rule.fieldType === 'enum' && rule.allowedValues) {
    const options = rule.allowedValues.split(';').map(v => v.trim().toLowerCase());
    const lowerValue = value.toLowerCase();
    
    // Simple logic: if supplier value contains an option, use that option.
    // E.g., "многослойное антибликовое FMC" contains "многослойное" and "fmc"
    // which maps to "Полное многослойное (FMC)" in our sample data.
    const fmcOption = rule.allowedValues.split(';').find(o => o.toLowerCase().includes('fmc'));
    if (lowerValue.includes('fmc') && fmcOption) return fmcOption;

    const multiLayerOption = rule.allowedValues.split(';').find(o => o.toLowerCase().includes('многослойное'));
    if (lowerValue.includes('многослойное') && multiLayerOption) return multiLayerOption;
    
    // Fallback to first option if no match found
    return rule.allowedValues.split(';')[0].trim();
  }
  
  // For special cases like "да" -> "Влагозащищенный"
  if (rule.parameter.includes('Защита от влаги') && value.toLowerCase() === 'да') {
    return 'Влагозащищенный';
  }

  // Handle specific formats like temperature range
  if (rule.parameter.includes('Диапазон рабочих температур')) {
    return value.replace(/°С/g, '').replace('…', '...').trim();
  }

  // Fallback to the original value if no other rule applies
  return value;
};


/**
 * Performs the initial automatic mapping of supplier parameters to dictionary rules.
 */
export const getInitialMappings = (
  product: SupplierProduct,
  dictionary: DictionaryRule[]
): MappedParameter[] => {
  const characteristics = product.rawCharacteristics;
  const mappedParams: MappedParameter[] = [];

  for (const supplierKey in characteristics) {
    const supplierValue = characteristics[supplierKey];
    let match: DictionaryRule | undefined = undefined;

    // Find a match in the dictionary
    match = dictionary.find(rule => 
      rule.parameter.toLowerCase().includes(supplierKey.toLowerCase()) ||
      rule.synonyms.some(synonym => synonym.toLowerCase() === supplierKey.toLowerCase())
    );

    if (match) {
      mappedParams.push({
        id: `${supplierKey}-${Date.now()}`,
        supplierKey,
        supplierValue,
        dictionaryKey: match.parameter,
        normalizedValue: normalizeValue(supplierValue, match),
        status: 'matched',
      });
    } else {
      mappedParams.push({
        id: `${supplierKey}-${Date.now()}`,
        supplierKey,
        supplierValue,
        dictionaryKey: null,
        normalizedValue: null,
        status: 'unmatched',
      });
    }
  }

  return mappedParams;
};
