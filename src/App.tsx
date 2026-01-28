import { useState, useCallback, useMemo } from 'react'
import { WorldMap } from './components/Map/WorldMap'
import { FilterPanel } from './components/Filter/FilterPanel'
import { Header } from './components/Layout/Header'
import { Legend } from './components/Layout/Legend'
import { NewsPanel } from './components/News/NewsPanel'
import { AddConflictForm } from './components/AddConflict/AddConflictForm'
import { EditConflictForm } from './components/EditConflict/EditConflictForm'
import { LoginModal } from './components/Auth/LoginModal'
import { StatsPanel } from './components/Stats/StatsPanel'
import { TimelinePanel } from './components/Timeline/TimelinePanel'
import { ConflictDetailPanel } from './components/Detail/ConflictDetailPanel'
import { useConflictFilter } from './hooks/useConflictFilter'
import { useConflicts } from './hooks/useConflicts'
import { useAuth } from './hooks/useAuth'
import type { Conflict } from './types/conflict'

function App() {
  const { conflicts, isLoading, error, addConflict, updateConflict, deleteConflict } = useConflicts()
  const { isAdmin, signIn, signOut, error: authError } = useAuth()
  const [isAddFormOpen, setIsAddFormOpen] = useState(false)
  const [isLoginOpen, setIsLoginOpen] = useState(false)
  const [editingConflict, setEditingConflict] = useState<Conflict | null>(null)
  const [newsConflict, setNewsConflict] = useState<Conflict | null>(null)
  const [detailConflict, setDetailConflict] = useState<Conflict | null>(null)
  const [isStatsOpen, setIsStatsOpen] = useState(false)
  const [isTimelineOpen, setIsTimelineOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const {
    filters,
    filteredConflicts,
    toggleType,
    toggleIntensity,
    toggleRegion,
    resetFilters,
    hasActiveFilters,
  } = useConflictFilter(conflicts)

  const searchedConflicts = useMemo(() => {
    if (!searchQuery.trim()) return filteredConflicts

    const query = searchQuery.toLowerCase()
    return filteredConflicts.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query) ||
        c.parties.some((p) => p.toLowerCase().includes(query)) ||
        c.region.toLowerCase().includes(query)
    )
  }, [filteredConflicts, searchQuery])

  const handleAddConflict = useCallback(
    async (newConflict: Conflict) => {
      const { id, ...conflictData } = newConflict
      await addConflict(conflictData)
    },
    [addConflict]
  )

  const handleEditConflict = useCallback(
    (conflict: Conflict) => {
      if (!isAdmin) return
      setEditingConflict(conflict)
    },
    [isAdmin]
  )

  const handleSaveConflict = useCallback(
    async (conflict: Conflict) => {
      await updateConflict(conflict)
    },
    [updateConflict]
  )

  const handleDeleteConflict = useCallback(
    async (id: string) => {
      if (!isAdmin) return
      await deleteConflict(id)
    },
    [deleteConflict, isAdmin]
  )

  const handleShowNews = useCallback((conflict: Conflict) => {
    setDetailConflict(null)
    setNewsConflict(conflict)
  }, [])

  const handleCloseNews = useCallback(() => {
    setNewsConflict(null)
  }, [])

  const handleShowDetail = useCallback((conflict: Conflict) => {
    setNewsConflict(null)
    setDetailConflict(conflict)
  }, [])

  const handleCloseDetail = useCallback(() => {
    setDetailConflict(null)
  }, [])

  const handleOpenAddForm = useCallback(() => {
    setIsAddFormOpen(true)
  }, [])

  const handleCloseAddForm = useCallback(() => {
    setIsAddFormOpen(false)
  }, [])

  const handleCloseEditForm = useCallback(() => {
    setEditingConflict(null)
  }, [])

  const handleOpenLogin = useCallback(() => {
    setIsLoginOpen(true)
  }, [])

  const handleCloseLogin = useCallback(() => {
    setIsLoginOpen(false)
  }, [])

  const handleLogout = useCallback(async () => {
    await signOut()
  }, [signOut])

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
  }, [])

  const handleSelectConflict = useCallback((conflict: Conflict) => {
    setIsTimelineOpen(false)
    setDetailConflict(conflict)
  }, [])

  return (
    <div className="app">
      <Header
        isAdmin={isAdmin}
        conflicts={filteredConflicts}
        onAddClick={handleOpenAddForm}
        onLoginClick={handleOpenLogin}
        onLogoutClick={handleLogout}
        onSearch={handleSearch}
        onStatsClick={() => setIsStatsOpen(true)}
        onTimelineClick={() => setIsTimelineOpen(true)}
      />
      <main className="main">
        {isLoading && (
          <div className="loading-overlay">
            <div className="loading-spinner" />
            <p className="loading-text">데이터를 불러오는 중...</p>
          </div>
        )}

        {error && (
          <div className="error-banner">
            <p>오류: {error}</p>
          </div>
        )}

        <WorldMap
          conflicts={searchedConflicts}
          onShowNews={handleShowNews}
          onShowDetail={handleShowDetail}
          onEdit={isAdmin ? handleEditConflict : undefined}
          onDelete={isAdmin ? handleDeleteConflict : undefined}
        />
        <FilterPanel
          filters={filters}
          onToggleType={toggleType}
          onToggleIntensity={toggleIntensity}
          onToggleRegion={toggleRegion}
          onReset={resetFilters}
          hasActiveFilters={hasActiveFilters}
          totalCount={conflicts.length}
          filteredCount={searchedConflicts.length}
        />
        <Legend />

        {newsConflict && (
          <NewsPanel conflict={newsConflict} onClose={handleCloseNews} />
        )}

        {detailConflict && (
          <ConflictDetailPanel
            conflict={detailConflict}
            allConflicts={conflicts}
            onClose={handleCloseDetail}
            onSelectConflict={handleShowDetail}
          />
        )}

        {isStatsOpen && (
          <StatsPanel
            conflicts={filteredConflicts}
            onClose={() => setIsStatsOpen(false)}
          />
        )}

        {isTimelineOpen && (
          <TimelinePanel
            conflicts={filteredConflicts}
            onClose={() => setIsTimelineOpen(false)}
            onSelectConflict={handleSelectConflict}
          />
        )}
      </main>

      {isAddFormOpen && isAdmin && (
        <AddConflictForm onAdd={handleAddConflict} onClose={handleCloseAddForm} />
      )}

      {editingConflict && isAdmin && (
        <EditConflictForm
          conflict={editingConflict}
          onSave={handleSaveConflict}
          onClose={handleCloseEditForm}
        />
      )}

      {isLoginOpen && (
        <LoginModal
          onLogin={signIn}
          onClose={handleCloseLogin}
          error={authError}
        />
      )}
    </div>
  )
}

export default App
