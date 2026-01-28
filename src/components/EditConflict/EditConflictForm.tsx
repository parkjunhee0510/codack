import { useState } from 'react'
import type {
  Conflict,
  ConflictType,
  ConflictIntensity,
  ConflictStatus,
  Region,
} from '../../types/conflict'
import './EditConflictForm.css'

interface EditConflictFormProps {
  conflict: Conflict
  onSave: (conflict: Conflict) => void
  onClose: () => void
}

const CONFLICT_TYPES: ConflictType[] = [
  '영토',
  '영토/침공',
  '내전',
  '종교',
  '자원',
  '민족',
  '정치',
]

const INTENSITIES: { value: ConflictIntensity; label: string }[] = [
  { value: 'high', label: '높음' },
  { value: 'medium', label: '중간' },
  { value: 'low', label: '낮음' },
]

const STATUSES: ConflictStatus[] = ['진행중', '휴전', '긴장']

const REGIONS: Region[] = ['유럽', '아시아', '중동', '아프리카', '아메리카', '오세아니아']

interface FormData {
  name: string
  latitude: string
  longitude: string
  type: ConflictType
  intensity: ConflictIntensity
  startDate: string
  status: ConflictStatus
  parties: string
  description: string
  region: Region
}

export function EditConflictForm({ conflict, onSave, onClose }: EditConflictFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: conflict.name,
    latitude: String(conflict.coordinates[0]),
    longitude: String(conflict.coordinates[1]),
    type: conflict.type,
    intensity: conflict.intensity,
    startDate: conflict.startDate,
    status: conflict.status,
    parties: conflict.parties.join(', '),
    description: conflict.description,
    region: conflict.region,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({})

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {}

    if (!formData.name.trim()) {
      newErrors.name = '분쟁명을 입력해주세요'
    }

    const lat = parseFloat(formData.latitude)
    if (isNaN(lat) || lat < -90 || lat > 90) {
      newErrors.latitude = '위도는 -90 ~ 90 사이 값이어야 합니다'
    }

    const lng = parseFloat(formData.longitude)
    if (isNaN(lng) || lng < -180 || lng > 180) {
      newErrors.longitude = '경도는 -180 ~ 180 사이 값이어야 합니다'
    }

    if (!formData.startDate) {
      newErrors.startDate = '시작일을 입력해주세요'
    }

    if (!formData.parties.trim()) {
      newErrors.parties = '분쟁 당사자를 입력해주세요'
    }

    if (!formData.description.trim()) {
      newErrors.description = '설명을 입력해주세요'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) {
      return
    }

    const updatedConflict: Conflict = {
      id: conflict.id,
      name: formData.name.trim(),
      coordinates: [parseFloat(formData.latitude), parseFloat(formData.longitude)],
      type: formData.type,
      intensity: formData.intensity,
      startDate: formData.startDate,
      status: formData.status,
      parties: formData.parties.split(',').map((p) => p.trim()),
      description: formData.description.trim(),
      region: formData.region,
    }

    onSave(updatedConflict)
    onClose()
  }

  return (
    <div className="edit-conflict-overlay" onClick={onClose}>
      <div className="edit-conflict-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">분쟁지역 수정</h2>
          <button className="modal-close" onClick={onClose} aria-label="닫기">
            X
          </button>
        </div>

        <form className="edit-conflict-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">
              분쟁명 *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              className={`form-input ${errors.name ? 'form-input--error' : ''}`}
              value={formData.name}
              onChange={handleChange}
              placeholder="예: 러시아-우크라이나 전쟁"
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="latitude">
                위도 *
              </label>
              <input
                type="number"
                id="latitude"
                name="latitude"
                className={`form-input ${errors.latitude ? 'form-input--error' : ''}`}
                value={formData.latitude}
                onChange={handleChange}
                placeholder="-90 ~ 90"
                step="any"
              />
              {errors.latitude && <span className="form-error">{errors.latitude}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="longitude">
                경도 *
              </label>
              <input
                type="number"
                id="longitude"
                name="longitude"
                className={`form-input ${errors.longitude ? 'form-input--error' : ''}`}
                value={formData.longitude}
                onChange={handleChange}
                placeholder="-180 ~ 180"
                step="any"
              />
              {errors.longitude && <span className="form-error">{errors.longitude}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="type">
                분쟁 유형
              </label>
              <select
                id="type"
                name="type"
                className="form-select"
                value={formData.type}
                onChange={handleChange}
              >
                {CONFLICT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="intensity">
                분쟁 강도
              </label>
              <select
                id="intensity"
                name="intensity"
                className="form-select"
                value={formData.intensity}
                onChange={handleChange}
              >
                {INTENSITIES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="status">
                현재 상태
              </label>
              <select
                id="status"
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="region">
                지역
              </label>
              <select
                id="region"
                name="region"
                className="form-select"
                value={formData.region}
                onChange={handleChange}
              >
                {REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="startDate">
              시작일 *
            </label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              className={`form-input ${errors.startDate ? 'form-input--error' : ''}`}
              value={formData.startDate}
              onChange={handleChange}
            />
            {errors.startDate && <span className="form-error">{errors.startDate}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="parties">
              분쟁 당사자 * (쉼표로 구분)
            </label>
            <input
              type="text"
              id="parties"
              name="parties"
              className={`form-input ${errors.parties ? 'form-input--error' : ''}`}
              value={formData.parties}
              onChange={handleChange}
              placeholder="예: 러시아, 우크라이나"
            />
            {errors.parties && <span className="form-error">{errors.parties}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">
              설명 *
            </label>
            <textarea
              id="description"
              name="description"
              className={`form-textarea ${errors.description ? 'form-input--error' : ''}`}
              value={formData.description}
              onChange={handleChange}
              placeholder="분쟁에 대한 상세 설명을 입력해주세요"
              rows={4}
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              취소
            </button>
            <button type="submit" className="btn btn--primary">
              저장
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
