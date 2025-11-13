export interface DictionaryRule {
  parameter: string;
  fieldType: 'enum' | 'формат' | 'число';
  allowedValues: string | null;
  isRequired: boolean;
  synonyms: string[];
  description: string;
}

export interface SupplierProduct {
  sku: string;
  name: string;
  rawCharacteristics: Record<string, string>;
}

export interface MappedParameter {
  id: string; // Unique ID for React key
  supplierKey: string;
  supplierValue: string;
  dictionaryKey: string | null; // null if not matched
  normalizedValue: string | null;
  status: 'matched' | 'unmatched' | 'manual';
}
