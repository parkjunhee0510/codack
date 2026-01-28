export type ConflictRow = {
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
  created_at: string
  updated_at: string
}

export type ConflictInsert = {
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
}

export type ConflictUpdate = Partial<ConflictInsert>

export type Database = {
  public: {
    Tables: {
      conflicts: {
        Row: ConflictRow
        Insert: ConflictInsert
        Update: ConflictUpdate
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
