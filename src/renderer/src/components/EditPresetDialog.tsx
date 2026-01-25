import React, { useEffect, useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useAtom } from 'jotai'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { presetService } from '../services/presetService'
import {
  presetEditDialogOpenAtom,
  editingPresetIdAtom,
  presetsAtom,
  selectedPresetIdAtom
} from '../store/atoms/presets'
import { selectedSkinsAtom, SelectedSkin } from '../store/atoms'
import { toast } from 'sonner'

export const EditPresetDialog: React.FC = () => {
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = useAtom(presetEditDialogOpenAtom)
  const [editingPresetId, setEditingPresetId] = useAtom(editingPresetIdAtom)
  const [presets, setPresets] = useAtom(presetsAtom)
  const [selectedSkins, setSelectedSkins] = useAtom(selectedSkinsAtom)
  const [selectedPresetId, setSelectedPresetId] = useAtom(selectedPresetIdAtom)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Store original state to restore on cancel
  const originalSkinsRef = useRef<SelectedSkin[]>([])
  const originalPresetIdRef = useRef<string | null>(null)
  const isInitializedRef = useRef(false)

  useEffect(() => {
    if (isOpen && editingPresetId) {
      const preset = presets.find((p) => p.id === editingPresetId)
      if (preset) {
        // Snapshot current state only if not already initialized for this session
        // We use a ref to prevent overwriting the snapshot if the component re-renders while open
        if (!isInitializedRef.current) {
          originalSkinsRef.current = [...selectedSkins]
          originalPresetIdRef.current = selectedPresetId
          isInitializedRef.current = true

          // Load preset data
          setName(preset.name)
          setDescription(preset.description || '')

          // Load skins from preset
          const newSkins = presetService.convertToSelectedSkins(preset.skins)
          setSelectedSkins(newSkins)
          setSelectedPresetId(preset.id)
        }
      } else {
        setIsOpen(false)
      }
    } else {
      // Reset initialization flag when closed
      isInitializedRef.current = false
    }
  }, [
    isOpen,
    editingPresetId,
    presets,
    selectedSkins,
    selectedPresetId,
    setIsOpen,
    setSelectedSkins,
    setSelectedPresetId
  ])

  const handleClose = () => {
    if (isSaving) return

    // Restore original state
    if (isInitializedRef.current) {
      setSelectedSkins(originalSkinsRef.current)
      setSelectedPresetId(originalPresetIdRef.current)
    }

    setIsOpen(false)
    setEditingPresetId(null)
    setName('')
    setDescription('')
    setError(null)
    isInitializedRef.current = false
  }

  const handleSave = async () => {
    if (!editingPresetId) return
    if (!name.trim()) {
      setError(t('presets.errors.nameRequired', 'Name is required'))
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      const updatedPreset = await presetService.updatePreset(editingPresetId, {
        name: name.trim(),
        description: description.trim() || undefined,
        skins: presetService.convertToPresetSkins(selectedSkins)
      })

      // Update local list
      setPresets((prev) => prev.map((p) => (p.id === updatedPreset.id ? updatedPreset : p)))

      toast.success(
        t('presets.updateSuccess', {
          name: updatedPreset.name,
          defaultValue: 'Preset updated successfully'
        })
      )

      // Close without restoring (keep the edited state as it is now "saved")
      setIsOpen(false)
      setEditingPresetId(null)
      setName('')
      setDescription('')
      isInitializedRef.current = false
    } catch (err) {
      console.error(err)
      setError(
        err instanceof Error ? err.message : t('presets.errors.saveFailed', 'Failed to save preset')
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t('presets.editDialog.title', 'Edit Preset')}</DialogTitle>
          <DialogDescription>
            {t(
              'presets.editDialog.description',
              'Update preset details and selection. The current selected skins in the app will be saved to this preset.',
              { count: selectedSkins.length }
            )}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="edit-preset-name">{t('presets.saveDialog.nameLabel', 'Name')}</Label>
            <Input
              id="edit-preset-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('presets.saveDialog.namePlaceholder', 'My Awesome Preset')}
              disabled={isSaving}
              autoFocus
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-preset-description">
              {t('presets.saveDialog.descriptionLabel', 'Description')}
            </Label>
            <Textarea
              id="edit-preset-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t(
                'presets.saveDialog.descriptionPlaceholder',
                'Optional description...'
              )}
              disabled={isSaving}
              rows={3}
            />
          </div>
          {error && <div className="text-sm text-destructive">{error}</div>}
        </div>
        <DialogFooter>
          <Button onClick={handleClose} variant="outline" disabled={isSaving}>
            {t('common.cancel', 'Cancel')}
          </Button>
          <Button onClick={handleSave} disabled={isSaving || !name.trim()}>
            {isSaving ? t('common.saving', 'Saving...') : t('common.save', 'Save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
