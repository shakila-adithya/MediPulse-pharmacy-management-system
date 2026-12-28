import { useState } from "react";
import Button from "../../components/common/Button";
import DataTable from "../../components/common/DataTable";
import ErrorState from "../../components/common/ErrorState";
import PageHeader from "../../components/common/PageHeader";
import StatusBadge from "../../components/common/StatusBadge";
import useLoad from "../../hooks/useLoad";
import useNotifications from "../../hooks/useNotifications";
import { adminService } from "../../services";

export default function AdminPharmaciesPage() {
  const { data, error, isLoading, reload } = useLoad(adminService.listPharmacies);
  const { pushToast } = useNotifications();
  const [busyId, setBusyId] = useState(null);

  const toggle = async (row) => {
    const deactivate = row.status === "active";
    if (deactivate && !window.confirm(`Hide ${row.name} from customers?`)) return;
    setBusyId(row.id);
    try {
      await adminService.setPharmacyStatus(row.id, deactivate ? "INACTIVE" : "ACTIVE");
    } catch (requestError) {
      pushToast({ type: "error", message: requestError.message });
    }
    await reload();
    setBusyId(null);
  };

  if (error && !data) return <ErrorState description={error} onRetry={reload} />;

  const columns = [
    { key: "name", header: "Pharmacy", render: (row) => <span><span className="block font-medium text-slate-800">{row.name}</span><span className="text-xs text-slate-500">{row.address}</span></span> },
    { key: "owner", header: "Owner", render: (row) => row.owner ? <span>{row.owner.fullName}{row.owner.status === "PENDING_APPROVAL" && <span className="block text-xs font-semibold text-warning-700">Account not approved</span>}</span> : "No account" },
    { key: "inventoryCount", header: "Medicines" },
    { key: "reservationCount", header: "Reservations" },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
    { key: "actions", header: "Actions", render: (row) => <Button size="sm" variant="outline" isLoading={busyId === row.id} onClick={() => toggle(row)}>{row.status === "active" ? "Deactivate" : "Activate"}</Button> },
  ];

  return (
    <>
      <PageHeader title="Pharmacies" description="Inactive pharmacies are hidden from customers." />
      <DataTable columns={columns} data={data} isLoading={isLoading} emptyTitle="No pharmacies yet." />
    </>
  );
}
