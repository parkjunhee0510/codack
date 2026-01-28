import { useState, useMemo, useCallback } from 'react'
import type {
  Conflict,
  FilterState,
  ConflictType,
  ConflictIntensity,
  Region,
} from '../types/conflict'

const initialFilterState: FilterState = {
  types: [],
  intensities: [],
  regions: [],
}

export function useConflictFilter(conflicts: Conflict[]) {
  const [filters, setFilters] = useState<FilterState>(initialFilterState)

  const filteredConflicts = useMemo(() => {
    return conflicts.filter((conflict) => {
      const typeMatch =
        filters.types.length === 0 || filters.types.includes(conflict.type)
      const intensityMatch =
        filters.intensities.length === 0 ||
        filters.intensities.includes(conflict.intensity)
      const regionMatch =
        filters.regions.length === 0 || filters.regions.includes(conflict.region)

      return typeMatch && intensityMatch && regionMatch
    })
  }, [conflicts, filters])

  const toggleType = useCallback((type: ConflictType) => {
    setFilters((prev) => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter((t) => t !== type)
        : [...prev.types, type],
    }))
  }, [])

  const toggleIntensity = useCallback((intensity: ConflictIntensity) => {
    setFilters((prev) => ({
      ...prev,
      intensities: prev.intensities.includes(intensity)
        ? prev.intensities.filter((i) => i !== intensity)
        : [...prev.intensities, intensity],
    }))
  }, [])

  const toggleRegion = useCallback((region: Region) => {
    setFilters((prev) => ({
      ...prev,
      regions: prev.regions.includes(region)
        ? prev.regions.filter((r) => r !== region)
        : [...prev.regions, region],
    }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(initialFilterState)
  }, [])

  const hasActiveFilters = useMemo(() => {
    return (
      filters.types.length > 0 ||
      filters.intensities.length > 0 ||
      filters.regions.length > 0
    )
  }, [filters])

  return {
    filters,
    filteredConflicts,
    toggleType,
    toggleIntensity,
    toggleRegion,
    resetFilters,
    hasActiveFilters,
  }
}
