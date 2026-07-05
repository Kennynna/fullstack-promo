import { useCallback, useState } from 'react';
import type { Promocode } from '../../../types';

export type PromocodeModalMode = 'create' | 'edit' | 'apply' | null;

export function usePromocodesModals() {
  const [modalMode, setModalMode] = useState<PromocodeModalMode>(null);
  const [selected, setSelected] = useState<Promocode | null>(null);
  const [modalFormKey, setModalFormKey] = useState(0);
  const [deactivateTarget, setDeactivateTarget] = useState<Promocode | null>(null);

  const closeModal = useCallback(() => {
    setModalMode(null);
    setSelected(null);
    setModalFormKey((key) => key + 1);
  }, []);

  const openCreateModal = useCallback(() => {
    setSelected(null);
    setModalMode('create');
  }, []);

  const openEditModal = useCallback((promocode: Promocode) => {
    setSelected(promocode);
    setModalMode('edit');
  }, []);

  const openApplyModal = useCallback((promocode: Promocode) => {
    setSelected(promocode);
    setModalMode('apply');
  }, []);

  const closeDeactivateConfirm = useCallback(() => {
    setDeactivateTarget(null);
  }, []);

  const openDeactivateConfirm = useCallback((promocode: Promocode) => {
    setDeactivateTarget(promocode);
  }, []);

  return {
    modalMode,
    selected,
    modalFormKey,
    deactivateTarget,
    closeModal,
    openCreateModal,
    openEditModal,
    openApplyModal,
    closeDeactivateConfirm,
    openDeactivateConfirm,
    isModalOpen: modalMode !== null,
    isConfirmOpen: deactivateTarget !== null,
  };
}
