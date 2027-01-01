import { useState } from "react";
import Button from "../../components/common/Button";
import DataTable from "../../components/common/DataTable";
import ErrorState from "../../components/common/ErrorState";
import FormError from "../../components/common/FormError";
import Input from "../../components/common/Input";
import Modal from "../../components/common/Modal";
import PageHeader from "../../components/common/PageHeader";
import SearchBar from "../../components/common/SearchBar";
import Select from "../../components/common/Select";
import StatusBadge from "../../components/common/StatusBadge";
import useForm from "../../hooks/useForm";
import useLoad from "../../hooks/useLoad";
import useNotifications from "../../hooks/useNotifications";
import { portalService } from "../../services";
import { countdown, formatCurrency } from "../../utils/formatters";

const NEXT_STEP = {
  Pending: { status: "CONFIRMED", label: "Confirm" },
  Confirmed: { status: "READY", label: "Mark ready" },
  "Ready for Pickup": { status: "COMPLETED", label: "Collected" },
};
const STATUSES = ["Pending", "Confirmed", "Ready for Pickup", "Completed", "Cancelled", "Expired"];
const FILTERS = [{ value: "active", label: "Active" }, { value: "all", label: "All" }, ...STATUSES.map((value) => ({ value, label: value }))];

export default function PharmacyReservationsPage() {
  const { data, error, isLoading, reload } = useLoad(portalService.listReservations);
  const { pushToast } = useNotifications();
  const [filter, setFilter] = useState("active");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const advance = async (row) => {
    setBusyId(row.id);
    try {
      await portalService.updateReservation(row.id, NEXT_STEP[row.status].status);
    } catch (requestError) {
      pushToast({ type: "error", message: requestError.message });
    }
    await reload();
    setBusyId(null);
  };

  if (error && !data) return <ErrorState description={error} onRetry={reload} />;

  const search = query.trim().toLowerCase();
  const rows = (data || []).filter((row) =>
    (filter === "all" || (filter === "active" ? NEXT_STEP[row.status] : row.status === filter)) &&
    `${row.code} ${row.customer.fullName} ${row.customer.phone}`.toLowerCase().includes(search));

  const columns = [
    { key: "code", header: "Code", render: (row) => <span className="font-mono font-semibold">{row.code}</span> },
    { key: "customer", header: "Customer", render: (row) => <span><span className="block font-medium text-slate-800">{row.customer.fullName}</span><span className="text-xs text-slate-500">{row.customer.phone}</span></span> },
    { key: "medicine", header: "Medicine", render: (row) => <span>{row.quantity} × {row.medicine.name}{row.medicine.requiresPrescription && <span className="block text-xs font-semibold text-info-700">Check prescription</span>}</span> },
    { key: "total", header: "Total", render: (row) => formatCurrency(row.total) },
    { key: "status", header: "Status", render: (row) => <span><StatusBadge status={row.status} />{NEXT_STEP[row.status] && <span className="mt-1 block text-xs text-slate-500">{countdown(row.expiresAt)}</span>}</span> },
    { key: "actions", header: "Actions", render: (row) => NEXT_STEP[row.status] ? (
      <span className="flex gap-1.5">
        <Button size="sm" isLoading={busyId === row.id} onClick={() => advance(row)}>{NEXT_STEP[row.status].label}</Button>
        <Button size="sm" variant="ghost" onClick={() => setCancelling(row)}>Cancel</Button>
      </span>
    ) : "—" },
  ];

  return (
    <>
      <PageHeader title="Reservations" description="Ask for the pickup code, take payment, then press Collected." />
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_15rem]">
        <SearchBar value={query} onChange={setQuery} placeholder="Search by code, name or phone" />
        <Select aria-label="Status" options={FILTERS} value={filter} onChange={(event) => setFilter(event.target.value)} />
      </div>
      <DataTable columns={columns} data={rows} isLoading={isLoading} emptyTitle="No reservations here." />
      {cancelling && <CancelModal row={cancelling} onClose={() => setCancelling(null)} onDone={() => { setCancelling(null); reload(); }} />}
    </>
  );
}

function CancelModal({ row, onClose, onDone }) {
  const form = useForm({ reason: "" });
  const submit = form.handleSubmit(async ({ reason }) => {
    await portalService.updateReservation(row.id, "CANCELLED", reason);
    onDone();
  });
  return (
    <Modal title={`Cancel ${row.code}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <FormError>{form.errors.form}</FormError>
        <p className="text-sm text-slate-600">{row.quantity} × {row.medicine.name} goes back into stock and {row.customer.fullName} is notified.</p>
        <Input label="Reason" placeholder="Optional, shown to the customer" maxLength={200} {...form.field("reason")} />
        <Button type="submit" variant="danger" fullWidth isLoading={form.isSaving}>Cancel reservation</Button>
      </form>
    </Modal>
  );
}
