import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Mail, Pencil, Phone, ShieldCheck } from "lucide-react";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import FormError from "../../components/common/FormError";
import Input from "../../components/common/Input";
import PageHeader from "../../components/common/PageHeader";
import StatusBadge from "../../components/common/StatusBadge";
import useAuth from "../../hooks/useAuth";
import useForm from "../../hooks/useForm";
import useNotifications from "../../hooks/useNotifications";
import { accountService } from "../../services";
import { formatDate } from "../../utils/formatters";

const ROLES = {
  CUSTOMER: { label: "Customer", links: [["/reservations", "My reservations"], ["/notifications", "Notifications"]] },
  PHARMACY: { label: "Pharmacy", links: [["/pharmacy", "Dashboard"], ["/pharmacy/details", "Pharmacy details"], ["/notifications", "Notifications"]] },
  ADMIN: { label: "Administrator", links: [["/admin", "Dashboard"], ["/notifications", "Notifications"]] },
};
const STATUSES = { ACTIVE: "active", PENDING_APPROVAL: "Pending", DISABLED: "inactive" };

const initialsOf = (name) => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

export default function ProfilePage() {
  const { user } = useAuth();
  const [open, setOpen] = useState(null); // null, "details" or "password"
  const role = ROLES[user.accountType];
  const details = [
    { icon: Mail, label: "Email", value: user.email },
    { icon: Phone, label: "Phone", value: user.phone },
    { icon: ShieldCheck, label: "Account type", value: role.label },
    { icon: CalendarDays, label: "Member since", value: formatDate(user.createdAt) },
  ];
  const close = () => setOpen(null);

  return (
    <div className="container-page max-w-3xl py-8">
      <PageHeader title="My Profile" />
      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xl font-bold text-white">{initialsOf(user.fullName)}</span>
          <div className="min-w-0 flex-1">
            <h2 className="break-words text-xl font-bold text-slate-900">{user.fullName}</h2>
            <div className="mt-1"><StatusBadge status={STATUSES[user.status]} /></div>
          </div>
          {open !== "details" && <Button size="sm" variant="outline" icon={Pencil} onClick={() => setOpen("details")}>Edit</Button>}
        </div>

        {open === "details" ? <DetailsForm onClose={close} /> : (
          <dl className="mt-6 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
            {details.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="break-words text-sm font-medium text-slate-900">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-sm font-semibold">
          {role.links.map(([to, label]) => <Link key={to} to={to} className="text-primary-600 hover:text-primary-700">{label}</Link>)}
        </div>
      </Card>

      <Card className="mt-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-semibold text-slate-900">Password</h2>
          {open !== "password" && <Button size="sm" variant="outline" onClick={() => setOpen("password")}>Change password</Button>}
        </div>
        {open === "password" && <PasswordForm onClose={close} />}
      </Card>
    </div>
  );
}

function DetailsForm({ onClose }) {
  const { user, setUser } = useAuth();
  const { pushToast } = useNotifications();
  const form = useForm({ fullName: user.fullName, phone: user.phone });
  const submit = form.handleSubmit(async (values) => {
    const result = await accountService.updateProfile(values);
    setUser(result.user);
    pushToast({ type: "success", message: "Profile saved." });
    onClose();
  });

  return (
    <form onSubmit={submit} noValidate className="mt-6 space-y-4 border-t border-slate-100 pt-6">
      <FormError>{form.errors.form}</FormError>
      <Input label="Full Name" autoComplete="name" required {...form.field("fullName")} />
      <Input label="Phone Number" type="tel" autoComplete="tel" required {...form.field("phone")} />
      <div className="flex gap-2">
        <Button type="submit" isLoading={form.isSaving}>Save details</Button>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
}

function PasswordForm({ onClose }) {
  const { pushToast } = useNotifications();
  const form = useForm({ currentPassword: "", newPassword: "", confirm: "" });
  const submit = form.handleSubmit(async ({ currentPassword, newPassword, confirm }) => {
    if (newPassword !== confirm) return form.setErrors({ confirm: "Passwords do not match." });
    await accountService.changePassword({ currentPassword, newPassword });
    pushToast({ type: "success", message: "Password changed. Other devices were signed out." });
    onClose();
  });

  return (
    <form onSubmit={submit} noValidate className="mt-5 space-y-4">
      <FormError>{form.errors.form}</FormError>
      <Input label="Current Password" type="password" autoComplete="current-password" required {...form.field("currentPassword")} />
      <Input label="New Password" type="password" autoComplete="new-password" hint="At least 8 characters" required {...form.field("newPassword")} />
      <Input label="Confirm New Password" type="password" autoComplete="new-password" required {...form.field("confirm")} />
      <div className="flex gap-2">
        <Button type="submit" isLoading={form.isSaving}>Save password</Button>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
}
