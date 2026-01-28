export type ConflictType =
  | '영토'
  | '내전'
  | '종교'
  | '자원'
  | '민족'
  | '정치'
  | '영토/침공'

export type ConflictIntensity = 'high' | 'medium' | 'low'

export type ConflictStatus = '진행중' | '휴전' | '긴장'

export type Region =
  | '유럽'
  | '아시아'
  | '중동'
  | '아프리카'
  | '아메리카'
  | '오세아니아'

export interface Casualties {
  deaths?: number
  injured?: number
  displaced?: number
}

export interface Conflict {
  id: string
  name: string
  coordinates: [number, number]
  type: ConflictType
  intensity: ConflictIntensity
  startDate: string
  status: ConflictStatus
  parties: string[]
  description: string
  region: Region
  // Extended fields (optional)
  images?: string[]
  casualties?: Casualties
  relatedConflictIds?: string[]
  wikipediaUrl?: string
}

export interface FilterState {
  types: ConflictType[]
  intensities: ConflictIntensity[]
  regions: Region[]
}
