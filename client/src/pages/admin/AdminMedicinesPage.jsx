import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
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
import { adminService } from "../../services";
import { MEDICINE_TINTS } from "../../utils/medicineArt";

const CATEGORIES = ["Pain Relief", "Antibiotics", "Antihistamine", "Vitamins & Supplements", "Digestive Health", "Cardiac Care", "Diabetes Care", "Respiratory", "Skin Care", "Cold & Flu"];
const BLANK = { name: "", genericName: "", strength: "", dosageForm: "", manufacturer: "", category: CATEGORIES[0], description: "", requiresPrescription: false, image: "pill", isActive: true };
const toOptions = (values) => values.map((value) => ({ value, label: value }));

export default function AdminMedicinesPage() {
  const { data, error, isLoading, reload } = useLoad(adminService.listMedicines);
  const { pushToast } = useNotifications();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);

  if (error && !data) return <ErrorState description={error} onRetry={reload} />;

  const search = query.trim().toLowerCase();
  const rows = (data || []).filter((row) => `${row.name} ${row.genericName}`.toLowerCase().includes(search));
  const columns = [
    { key: "name", header: "Medicine", render: (row) => <span><span className="block font-medium text-slate-800">{row.name}</span><span className="text-xs text-slate-500">{row.genericName}</span></span> },
    { key: "category", header: "Category" },
    { key: "dosageForm", header: "Form" },
    { key: "requiresPrescription", header: "Prescription", render: (row) => (row.requiresPrescription ? "Required" : "No") },
    { key: "isActive", header: "Status", render: (row) => <StatusBadge status={row.isActive ? "active" : "inactive"} /> },
    { key: "actions", header: "Actions", render: (row) => <Button size="sm" variant="ghost" icon={Pencil} onClick={() => setEditing(row)}>Edit</Button> },
  ];

  return (
    <>
      <PageHeader title="Medicines" description="The shared catalogue that pharmacies choose from." action={<Button icon={Plus} onClick={() => setEditing(BLANK)}>Add medicine</Button>} />
      <SearchBar value={query} onChange={setQuery} placeholder="Search medicines" className="mb-5" />
      <DataTable columns={columns} data={rows} isLoading={isLoading} emptyTitle="No medicines found." />
      {editing && (
        <MedicineModal
          medicine={editing}
          onClose={() => setEditing(null)}
          onSaved={(name) => { setEditing(null); pushToast({ type: "success", message: `${name} saved.` }); reload(); }}
        />
      )}
    </>
  );
}

function MedicineModal({ medicine, onClose, onSaved }) {
  const form = useForm(medicine);
  const submit = form.handleSubmit(async ({ id, ...values }) => {
    const saved = id ? await adminService.updateMedicine(id, values) : await adminService.createMedicine(values);
    onSaved(saved.name);
  });
  const checkboxClass = "h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500";
  const description = form.field("description");

  return (
    <Modal title={medicine.id ? "Edit medicine" : "Add medicine"} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormError>{form.errors.form}</FormError>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" placeholder="Paracetamol 500mg" required {...form.field("name")} />
          <Input label="Generic name" required {...form.field("genericName")} />
          <Input label="Strength" required {...form.field("strength")} />
          <Input label="Dosage form" placeholder="Tablet" required {...form.field("dosageForm")} />
          <Input label="Manufacturer" required {...form.field("manufacturer")} />
          <Select label="Category" options={toOptions([...new Set([...CATEGORIES, medicine.category])])} value={form.values.category} onChange={form.field("category").onChange} />
          <Select label="Picture" options={toOptions(Object.keys(MEDICINE_TINTS))} value={form.values.image} onChange={form.field("image").onChange} />
        </div>
        <div>
          <label htmlFor="medicine-description" className="mb-1.5 block text-sm font-medium text-slate-700">Description <span className="text-danger-600">*</span></label>
          <textarea id="medicine-description" rows={3} value={description.value} onChange={description.onChange} aria-invalid={!!description.error} className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100" />
          {description.error && <p className="mt-1 text-xs text-danger-600">{description.error}</p>}
        </div>
        <div className="flex flex-wrap gap-5 text-sm text-slate-700">
          <label className="flex items-center gap-2"><input type="checkbox" className={checkboxClass} {...form.checkbox("requiresPrescription")} /> Needs a prescription</label>
          <label className="flex items-center gap-2"><input type="checkbox" className={checkboxClass} {...form.checkbox("isActive")} /> Visible to customers</label>
        </div>
        <Button type="submit" fullWidth isLoading={form.isSaving}>Save medicine</Button>
      </form>
    </Modal>
  );
}
