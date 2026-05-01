/**
 * Filter Context
 * Manages global filters for lists and tables
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import type { FilterParams } from '../types/common.types';

interface FilterContextType {
  filters: FilterParams;
  setFilters: (filters: FilterParams) => void;
  updateFilter: (key: string, value: unknown) => void;
  clearFilters: () => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [filters, setFiltersState] = useState<FilterParams>({
    skip: 0,
    take: 25,
  });

  const setFilters = useCallback((newFilters: FilterParams) => {
    setFiltersState(newFilters);
  }, []);

  const updateFilter = useCallback((key: string, value: unknown) => {
    setFiltersState((prev) => ({
      ...prev,
      [key]: value,
      skip: 0, // Reset to first page when filter changes
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFiltersState({
      skip: 0,
      take: 25,
    });
  }, []);

  return (
    <FilterContext.Provider value={{ filters, setFilters, updateFilter, clearFilters }}>
      {children}
    </FilterContext.Provider>
  );
};

// Note: This file exports both a component and a hook which is needed for context
// eslint-disable-next-line react-refresh/only-export-components
export const useFilterContext = () => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilterContext must be used within FilterProvider');
  }
  return context;
};
