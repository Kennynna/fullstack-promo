import { ConfirmModal } from '../components/ConfirmModal';
import { ApplyPromocodeForm } from '../components/ApplyPromocodeForm';
import { DataTable } from '../components/DataTable';
import { LoadingButton } from '../components/LoadingButton';
import { Modal } from '../components/Modal';
import { PromocodeForm } from '../components/PromocodeForm';
import { usePromocodesPage } from '../features/promocodes/hooks/usePromocodesPage';

export function PromocodesPage() {
  const {
    table,
    modals,
    filters,
    mutations,
    columns,
    data,
    isTableLoading,
    isPageBusy,
  } = usePromocodesPage();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-90">Промокоды</h2>
          <p className="mt-1 text-sm text-gray-60">
            Таблица читает данные из ClickHouse (Query). Мутации — в MongoDB (Command).
          </p>
        </div>
        <LoadingButton
          variant="primary"
          disabled={isPageBusy || modals.isModalOpen || modals.isConfirmOpen}
          onClick={modals.openCreateModal}
        >
          + Создать промокод
        </LoadingButton>
      </div>

      <div className="flex flex-wrap gap-4 rounded-lg bg-white p-4 shadow-sm">
        <form onSubmit={filters.handleSearchSubmit} className="flex flex-1 flex-col gap-1">
          <div className="flex gap-2">
            <input
              value={filters.searchInput}
              disabled={isTableLoading}
              onChange={(e) => filters.handleSearchInputChange(e.target.value)}
              placeholder="Поиск по коду или описанию..."
              aria-invalid={Boolean(filters.searchError)}
              className={`flex-1 rounded border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 ${filters.searchError ? 'border-error-60' : 'border-gray-30'}`}
            />
            <LoadingButton
              type="submit"
              variant="secondary"
              loading={isTableLoading}
              loadingText="Поиск..."
              disabled={mutations.isMutating}
            >
              Найти
            </LoadingButton>
          </div>
          {filters.searchError && <p className="text-sm text-error-60">{filters.searchError}</p>}
        </form>
        <select
          value={filters.isActiveFilter}
          disabled={isTableLoading || mutations.isMutating}
          onChange={(e) => filters.handleActiveFilterChange(e.target.value)}
          className="rounded border border-gray-30 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="">Все статусы</option>
          <option value="true">Только активные</option>
          <option value="false">Только неактивные</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        total={data?.total ?? 0}
        page={table.page}
        pageSize={table.pageSize}
        totalPages={data?.totalPages ?? 1}
        sorting={table.sorting}
        onSortingChange={table.onSortingChange}
        onPageChange={table.setPage}
        onPageSizeChange={table.onPageSizeChange}
        isLoading={isTableLoading}
      />

      {modals.modalMode === 'create' && (
        <Modal
          title="Новый промокод"
          onClose={modals.closeModal}
          isLoading={mutations.createMutation.isPending}
        >
          <PromocodeForm
            key={`create-${modals.modalFormKey}`}
            onCancel={modals.closeModal}
            isSubmitting={mutations.createMutation.isPending}
            onSubmit={(values) => mutations.createMutation.mutate(values)}
          />
        </Modal>
      )}

      {modals.modalMode === 'edit' && modals.selected && (
        <Modal
          title={`Редактирование: ${modals.selected.code}`}
          onClose={modals.closeModal}
          isLoading={mutations.updateMutation.isPending}
        >
          <PromocodeForm
            key={`edit-${modals.selected.id}-${modals.modalFormKey}`}
            initial={modals.selected}
            onCancel={modals.closeModal}
            isSubmitting={mutations.updateMutation.isPending}
            onSubmit={(values) =>
              mutations.updateMutation.mutate({ id: modals.selected!.id, values })
            }
          />
        </Modal>
      )}

      {modals.modalMode === 'apply' && modals.selected && (
        <Modal
          title={`Применить: ${modals.selected.code}`}
          onClose={modals.closeModal}
          isLoading={mutations.applyMutation.isPending}
        >
          <ApplyPromocodeForm
            key={`apply-${modals.selected.id}-${modals.modalFormKey}`}
            promocode={modals.selected}
            onCancel={modals.closeModal}
            isSubmitting={mutations.applyMutation.isPending}
            onSubmit={({ orderAmount }) =>
              mutations.applyMutation.mutate({ id: modals.selected!.id, amount: orderAmount })
            }
          />
        </Modal>
      )}

      {modals.deactivateTarget && (
        <ConfirmModal
          title="Деактивация промокода"
          message={`Вы уверены, что хотите деактивировать промокод «${modals.deactivateTarget.code}»? После деактивации его нельзя будет применить к новым заказам.`}
          confirmLabel="Деактивировать"
          isLoading={mutations.deleteMutation.isPending}
          onClose={modals.closeDeactivateConfirm}
          onConfirm={() => mutations.deleteMutation.mutate(modals.deactivateTarget!.id)}
        />
      )}
    </div>
  );
}
