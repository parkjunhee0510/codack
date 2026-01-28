import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Conflict, Casualties } from '../types/conflict'

interface ConflictRow {
  id: string
  name: string
  latitude: number
  longitude: number
  type: string
  intensity: string
  start_date: string
  status: string
  parties: string[]
  description: string
  region: string
  images?: string[]
  casualties?: Casualties
  related_conflict_ids?: string[]
  wikipedia_url?: string
}

function rowToConflict(row: ConflictRow): Conflict {
  return {
    id: row.id,
    name: row.name,
    coordinates: [row.latitude, row.longitude],
    type: row.type as Conflict['type'],
    intensity: row.intensity as Conflict['intensity'],
    startDate: row.start_date,
    status: row.status as Conflict['status'],
    parties: row.parties,
    description: row.description,
    region: row.region as Conflict['region'],
    images: row.images,
    casualties: row.casualties,
    relatedConflictIds: row.related_conflict_ids,
    wikipediaUrl: row.wikipedia_url,
  }
}

interface UseConflictsResult {
  conflicts: Conflict[]
  isLoading: boolean
  error: string | null
  addConflict: (conflict: Omit<Conflict, 'id'>) => Promise<boolean>
  updateConflict: (conflict: Conflict) => Promise<boolean>
  deleteConflict: (id: string) => Promise<boolean>
  refetch: () => Promise<void>
}

export function useConflicts(): UseConflictsResult {
  const [conflicts, setConflicts] = useState<Conflict[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchConflicts = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    const { data, error: fetchError } = await supabase
      .from('conflicts')
      .select('*')
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
      setConflicts([])
    } else if (data) {
      setConflicts(data.map((row) => rowToConflict(row as ConflictRow)))
    }

    setIsLoading(false)
  }, [])

  useEffect(() => {
    fetchConflicts()
  }, [fetchConflicts])

  useEffect(() => {
    const channel = supabase
      .channel('conflicts-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'conflicts' },
        () => {
          fetchConflicts()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchConflicts])

  const addConflict = useCallback(async (conflict: Omit<Conflict, 'id'>): Promise<boolean> => {
    const insertData = {
      name: conflict.name,
      latitude: conflict.coordinates[0],
      longitude: conflict.coordinates[1],
      type: conflict.type,
      intensity: conflict.intensity,
      start_date: conflict.startDate,
      status: conflict.status,
      parties: conflict.parties,
      description: conflict.description,
      region: conflict.region,
      images: conflict.images,
      casualties: conflict.casualties,
      related_conflict_ids: conflict.relatedConflictIds,
      wikipedia_url: conflict.wikipediaUrl,
    }

    const { error: insertError } = await supabase
      .from('conflicts')
      .insert(insertData)

    if (insertError) {
      setError(insertError.message)
      return false
    }

    return true
  }, [])

  const updateConflict = useCallback(async (conflict: Conflict): Promise<boolean> => {
    const updateData = {
      name: conflict.name,
      latitude: conflict.coordinates[0],
      longitude: conflict.coordinates[1],
      type: conflict.type,
      intensity: conflict.intensity,
      start_date: conflict.startDate,
      status: conflict.status,
      parties: conflict.parties,
      description: conflict.description,
      region: conflict.region,
      images: conflict.images,
      casualties: conflict.casualties,
      related_conflict_ids: conflict.relatedConflictIds,
      wikipedia_url: conflict.wikipediaUrl,
    }

    const { error: updateError } = await supabase
      .from('conflicts')
      .update(updateData)
      .eq('id', conflict.id)

    if (updateError) {
      setError(updateError.message)
      return false
    }

    return true
  }, [])

  const deleteConflict = useCallback(async (id: string): Promise<boolean> => {
    const { error: deleteError } = await supabase
      .from('conflicts')
      .delete()
      .eq('id', id)

    if (deleteError) {
      setError(deleteError.message)
      return false
    }

    return true
  }, [])

  return {
    conflicts,
    isLoading,
    error,
    addConflict,
    updateConflict,
    deleteConflict,
    refetch: fetchConflicts,
  }
}
