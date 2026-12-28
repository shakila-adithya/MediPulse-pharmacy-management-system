import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Button from "../../components/common/Button";
import DataTable from "../../components/common/DataTable";
import ErrorState from "../../components/common/ErrorState";
import Modal from "../../components/common/Modal";
import PageHeader from "../../components/common/PageHeader";
import SearchBar from "../../components/common/SearchBar";
import Select from "../../components/common/Select";
import StatusBadge from "../../components/common/StatusBadge";
import useAuth from "../../hooks/useAuth";
import useLoad from "../../hooks/useLoad";
import useNotifications from "../../hooks/useNotifications";
import { adminService } from "../../services";
import { formatDate } from "../../utils/formatters";

const ROLES = { CUSTOMER: "Customer", PHARMACY: "Pharmacy", ADMIN: "Admin" };
const STATUSES = { ACTIVE: "active", PENDING_APPROVAL: "Pending", DISABLED: "inactive" };
const STATUS_OPTIONS = [{ value: "PENDING_APPROVAL", label: "Waiting for approval" }, { value: "ACTIVE", label: "Active" }, { value: "DISABLED", label: "Disabled" }];

export default function UsersPage() {
  const { user: me } = useAuth();
  const { pushToast } = useNotifications();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [reset, setReset] = useState(null);
  const accountType = searchParams.get("accountType") || "";
  const status = searchParams.get("status") || "";

  const load = useCallback(() => adminService.listUsers({ query: submittedQuery, accountType, status }), [submittedQuery, accountType, status]);
  const { data, error, isLoading, reload } = useLoad(load);

  const setFilter = (key) => (event) => {
    const next = new URLSearchParams(searchParams);
    if (event.target.value) next.set(key, event.target.value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const run = async (row, action) => {
    setBusyId(row.id);
    try {
      await action();
    } catch (requestError) {
      pushToast({ type: "error", message: requestError.message });
    }
    await reload();
    setBusyId(null);
  };

  const disable = (row) => {
    if (window.confirm(`Disable ${row.email}? They will be signed out.`)) run(row, () => adminService.setUserStatus(row.id, "DISABLED"));
  };
  const resetPassword = (row) => {
    if (!window.confirm(`Reset the password for ${row.email}? Their current password stops working.`)) return;
    run(row, async () => setReset({ email: row.email, ...(await adminService.resetPassword(row.id)) }));
  };

  const columns = [
    { key: "fullName", header: "Name", render: (row) => <span><span className="block font-medium text-slate-800">{row.fullName}</span><span className="text-xs text-slate-500">{row.email}</span></span> },
    { key: "accountType", header: "Type", render: (row) => <span>{ROLES[row.accountType]}{row.accountType === "PHARMACY" && <span className="block text-xs text-slate-500">{row.pharmacy ? `${row.pharmacy.name}, ${row.pharmacy.city}` : "No details yet"}</span>}</span> },
    { key: "createdAt", header: "Joined", render: (row) => formatDate(row.createdAt) },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={STATUSES[row.status]} /> },
    { key: "actions", header: "Actions", render: (row) => row.id === me.id ? "You" : (
      <span className="flex gap-1.5">
        {row.status === "ACTIVE"
          ? <Button size="sm" variant="outline" isLoading={busyId === row.id} onClick={() => disable(row)}>Disable</Button>
          : <Button size="sm" isLoading={busyId === row.id} onClick={() => run(row, () => adminService.setUserStatus(row.id, "ACTIVE"))}>{row.status === "PENDING_APPROVAL" ? "Approve" : "Enable"}</Button>}
        <Button size="sm" variant="ghost" onClick={() => resetPassword(row)}>Reset password</Button>
      </span>
    ) },
  ];

  return (
    <>
      <PageHeader title="Users" />
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_11rem_13rem]">
        <SearchBar value={query} onChange={(value) => { setQuery(value); if (!value) setSubmittedQuery(""); }} onSubmit={setSubmittedQuery} placeholder="Search name or email, then press Enter" />
        <Select aria-label="Account type" placeholder="All types" options={Object.entries(ROLES).map(([value, label]) => ({ value, label }))} value={accountType} onChange={setFilter("accountType")} />
        <Select aria-label="Status" placeholder="All statuses" options={STATUS_OPTIONS} value={status} onChange={setFilter("status")} />
      </div>
      {error && !data ? <ErrorState description={error} onRetry={reload} /> : <DataTable columns={columns} data={data} isLoading={isLoading} emptyTitle="No users found." />}
      {reset && (
        <Modal title="Temporary password" onClose={() => setReset(null)}>
          <p className="text-sm text-slate-600">Give this to {reset.email}. It is shown only once. They should change it on their profile page.</p>
          <p className="mt-4 select-all rounded-lg bg-slate-100 px-4 py-3 text-center font-mono text-lg font-bold text-slate-900">{reset.temporaryPassword}</p>
        </Modal>
      )}
    </>
  );
}
