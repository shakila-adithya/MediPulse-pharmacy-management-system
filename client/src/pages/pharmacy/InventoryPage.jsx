import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { formatCurrency, formatDate } from "../../utils/formatters";

const STATUS_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "low-stock", label: "Low Stock" },
  { value: "out-of-stock", label: "Out of Stock or expired" },
];

export default function InventoryPage() {
  const { data, error, isLoading, reload } = useLoad(portalService.listInventory);
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null); // null, "new", or an inventory row
  const { pushToast } = useNotifications();
  const show = searchParams.get("show") || "";

  const rows = useMemo(() => (data || []).filter((row) =>
    (!show || row.status === show) && row.medicine.name.toLowerCase().includes(query.trim().toLowerCase())), [data, show, query]);

  const remove = async (row) => {
    if (!window.confirm(`Remove ${row.medicine.name} from your inventory?`)) return;
    try {
      await portalService.removeInventory(row.id);
      pushToast({ type: "success", message: `${row.medicine.name} removed.` });
    } catch (requestError) {
      pushToast({ type: "error", message: requestError.message });
    }
    reload();
  };

  const saved = (name) => {
    setEditing(null);
    pushToast({ type: "success", message: `${name} saved.` });
    reload();
  };

  if (error && !data) return <ErrorState description={error} onRetry={reload} />;

  const columns = [
    { key: "medicine", header: "Medicine", render: (row) => <span className="font-medium text-slate-800">{row.medicine.name}{!row.medicine.isActive && <span className="block text-xs font-normal text-slate-500">Hidden by administrator</span>}</span> },
    { key: "price", header: "Price", render: (row) => formatCurrency(row.price) },
    { key: "stock", header: "Stock" },
    { key: "expiryDate", header: "Expiry", render: (row) => <span className={row.isExpired ? "font-semibold text-danger-700" : ""}>{formatDate(row.expiryDate)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.isExpired ? "Expired" : row.status} /> },
    { key: "actions", header: "Actions", render: (row) => (
      <span className="flex gap-1">
        <Button size="sm" variant="ghost" icon={Pencil} aria-label={`Edit ${row.medicine.name}`} onClick={() => setEditing(row)} />
        <Button size="sm" variant="ghost" icon={Trash2} aria-label={`Remove ${row.medicine.name}`} onClick={() => remove(row)} />
      </span>
    ) },
  ];

  return (
    <>
      <PageHeader title="Inventory" description="Customers see changes straight away." action={<Button icon={Plus} onClick={() => setEditing("new")}>Add medicine</Button>} />
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_15rem]">
        <SearchBar value={query} onChange={setQuery} placeholder="Search your inventory" />
        <Select aria-label="Status" placeholder="All statuses" options={STATUS_OPTIONS} value={show} onChange={(event) => setSearchParams(event.target.value ? { show: event.target.value } : {}, { replace: true })} />
      </div>
      <DataTable columns={columns} data={rows} isLoading={isLoading} emptyTitle="No medicines found." emptyDescription="Add a medicine, or change your search." />
      {editing === "new" && <AddModal onClose={() => setEditing(null)} onSaved={saved} />}
      {editing && editing !== "new" && <EditModal row={editing} onClose={() => { setEditing(null); reload(); }} onSaved={saved} />}
    </>
  );
}

const toNumbers = ({ stock, threshold, price, expiryDate }) => ({
  stock: stock === "" ? undefined : Number(stock),
  threshold: threshold === "" ? undefined : Number(threshold),
  price: price === "" ? undefined : Number(price),
  expiryDate,
});

function StockFields({ form }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input label="Stock" type="number" min="0" step="1" required {...form.field("stock")} />
      <Input label="Low-stock level" type="number" min="0" step="1" required {...form.field("threshold")} />
      <Input label="Price (Rs.)" type="number" min="0.01" step="0.01" required {...form.field("price")} />
      <Input label="Expiry date" type="date" required {...form.field("expiryDate")} />
    </div>
  );
}

function AddModal({ onClose, onSaved }) {
  const { data: medicines, error } = useLoad(portalService.listAddableMedicines);
  const form = useForm({ medicineId: "", stock: "", threshold: "10", price: "", expiryDate: "" });
  const submit = form.handleSubmit(async (values) => {
    if (!values.medicineId) return form.setErrors({ form: "Choose a medicine." });
    const row = await portalService.addInventory({ medicineId: values.medicineId, ...toNumbers(values) });
    onSaved(row.medicine.name);
  });

  return (
    <Modal title="Add medicine" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormError>{form.errors.form || error}</FormError>
        <Select label="Medicine" required placeholder={medicines ? "Choose a medicine" : "Loading..."} options={(medicines || []).map((m) => ({ value: m.id, label: m.name }))} value={form.values.medicineId} onChange={form.field("medicineId").onChange} />
        {medicines?.length === 0 && <p className="text-sm text-slate-500">You already list every medicine in the catalogue. An administrator can add more.</p>}
        <StockFields form={form} />
        <Button type="submit" fullWidth isLoading={form.isSaving}>Add to inventory</Button>
      </form>
    </Modal>
  );
}

function EditModal({ row, onClose, onSaved }) {
  const form = useForm({ stock: String(row.stock), threshold: String(row.threshold), price: String(row.price), expiryDate: row.expiryDate });
  const submit = form.handleSubmit(async (values) => {
    await portalService.updateInventory(row.id, { ...toNumbers(values), previousStock: row.stock });
    onSaved(row.medicine.name);
  });
  return (
    <Modal title={row.medicine.name} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormError>{form.errors.form}</FormError>
        <StockFields form={form} />
        <Button type="submit" fullWidth isLoading={form.isSaving}>Save changes</Button>
      </form>
    </Modal>
  );
}
