import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ChevronDownIcon } from './icons';

interface ComboboxOption {
  value: string;
  label: string;
}

interface AutocompleteComboboxProps {
  options: ComboboxOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  createAction?: {
      value: string;
      label: string;
      onSelect: () => void;
  };
}

export const AutocompleteCombobox: React.FC<AutocompleteComboboxProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  createAction,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const getLabelForValue = (val: string | null): string => {
    if (val === null || val === undefined) return '';
    return options.find(o => o.value === val)?.label || val;
  };

  useEffect(() => {
    setInputValue(getLabelForValue(value));
  }, [value, options]);

  const combinedOptions = useMemo(() => {
    const filtered = options.filter(option =>
      option.label.toLowerCase().includes(inputValue.toLowerCase())
    );
    if (createAction) {
      return [...filtered, { value: createAction.value, label: createAction.label }];
    }
    return filtered;
  }, [inputValue, options, createAction]);

  const handleSelectOption = (optionValue: string | null) => {
    if (createAction && optionValue === createAction.value) {
      createAction.onSelect();
       setInputValue('');
    } else {
      onChange(optionValue);
      setInputValue(getLabelForValue(optionValue));
    }
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.blur();
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
        if (e.key === 'ArrowDown' || e.key === 'Enter') {
            setIsOpen(true);
        }
        return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => (prev + 1) % combinedOptions.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => (prev - 1 + combinedOptions.length) % combinedOptions.length);
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && combinedOptions[highlightedIndex]) {
          handleSelectOption(combinedOptions[highlightedIndex].value);
        } else if (inputValue === '' && value !== null) {
          handleSelectOption(null); // Allow clearing by deleting text and pressing enter
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setHighlightedIndex(-1);
        setInputValue(getLabelForValue(value));
        inputRef.current?.blur();
        break;
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setInputValue(getLabelForValue(value)); // Reset if not selected
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [value]);

  const showClearOption = value !== null && value !== undefined && value !== '';

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={e => {
            setInputValue(e.target.value);
            if (!isOpen) setIsOpen(true);
            setHighlightedIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full h-10 px-3 pr-10 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
        />
        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen)
            if(!isOpen) inputRef.current?.focus();
          }}
          className="absolute inset-y-0 right-0 flex items-center px-2 text-gray-400 hover:text-gray-200 rounded-r-md focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-500"
          aria-label="Toggle dropdown"
        >
          <ChevronDownIcon className={`h-5 w-5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {isOpen && (
        <ul className="absolute z-10 w-full mt-1 bg-gray-800 border border-gray-600 rounded-md shadow-lg max-h-60 overflow-y-auto"
          role="listbox"
        >
          {combinedOptions.length > 0 ? (
            combinedOptions.map((option, index) => (
              <li
                key={option.value}
                onClick={() => handleSelectOption(option.value)}
                onMouseEnter={() => setHighlightedIndex(index)}
                className={`px-3 py-2 cursor-pointer text-gray-200 ${
                  highlightedIndex === index ? 'bg-sky-600 text-white' : 'hover:bg-gray-700'
                } ${option.value === createAction?.value ? 'text-indigo-400 font-semibold border-t border-gray-600' : ''}`}
                role="option"
                aria-selected={value === option.value}
              >
                {option.label}
              </li>
            ))
          ) : (
            <li className="px-3 py-2 text-gray-500">Результатов не найдено</li>
          )}
          {showClearOption && (
            <>
              <hr className="border-gray-600"/>
              <li 
                onClick={() => handleSelectOption(null)}
                className="px-3 py-2 cursor-pointer text-rose-400 hover:bg-gray-700 hover:text-rose-300 font-medium"
                 onMouseEnter={() => setHighlightedIndex(combinedOptions.length)} // Highlight this option
              >
                Очистить сопоставление
              </li>
            </>
          )}
        </ul>
      )}
    </div>
  );
};
