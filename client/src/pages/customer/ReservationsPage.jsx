import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, MapPin, Phone } from "lucide-react";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import PageHeader from "../../components/common/PageHeader";
import StatusBadge from "../../components/common/StatusBadge";
import useLoad from "../../hooks/useLoad";
import useNotifications from "../../hooks/useNotifications";
import { customerService } from "../../services";
import { countdown, formatCurrency, formatDateTime } from "../../utils/formatters";

const ACTIVE = ["Pending", "Confirmed", "Ready for Pickup"];

const loadPage = async () => {
  const [reservations, alerts] = await Promise.all([customerService.listReservations(), customerService.listAlerts()]);
  return { reservations, alerts };
};

export default function ReservationsPage() {
  const { data, error, isLoading, reload } = useLoad(loadPage);
  const { pushToast } = useNotifications();
  const [busyId, setBusyId] = useState(null);

  const act = async (id, action, message) => {
    setBusyId(id);
    try {
      await action();
      pushToast({ type: "success", message });
    } catch (requestError) {
      pushToast({ type: "error", message: requestError.message });
    }
    await reload();
    setBusyId(null);
  };

  const cancel = (reservation) => {
    if (!window.confirm(`Cancel ${reservation.quantity} × ${reservation.medicine.name}?`)) return;
    act(reservation.id, () => customerService.cancelReservation(reservation.id), "Reservation cancelled.");
  };

  if (isLoading) return <LoadingSpinner fullPage label="Loading your reservations..." />;
  if (error && !data) return <ErrorState description={error} onRetry={reload} />;

  const active = data.reservations.filter((r) => ACTIVE.includes(r.status));
  const past = data.reservations.filter((r) => !ACTIVE.includes(r.status));

  return (
    <div className="container-page max-w-4xl py-8">
      <PageHeader title="My Reservations" description="Show the pickup code at the counter and pay there." />

      {active.length === 0 ? (
        <Card><EmptyState icon={CalendarCheck} title="No active reservations." description="Find a medicine and reserve it to collect in person." action={<Link to="/medicines" className="text-sm font-semibold text-primary-600 hover:text-primary-700">Find medicine</Link>} /></Card>
      ) : (
        <ul className="space-y-4">
          {active.map((r) => (
            <li key={r.id}>
              <Card>
                <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-slate-900">{r.quantity} × {r.medicine.name}</h2>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="flex items-center gap-1.5 text-sm text-slate-500"><MapPin className="h-3.5 w-3.5 shrink-0" /> {r.pharmacy.name}, {r.pharmacy.address}</p>
                    <p className="flex items-center gap-1.5 text-sm text-slate-500"><Phone className="h-3.5 w-3.5 shrink-0" /> {r.pharmacy.phone}</p>
                    <p className="text-xs text-slate-500">{countdown(r.expiresAt)} (until {formatDateTime(r.expiresAt)})</p>
                    {r.medicine.requiresPrescription && <p className="text-xs font-semibold text-info-700">Bring your prescription.</p>}
                  </div>
                  <div className="flex items-end justify-between gap-3 sm:flex-col">
                    <div className="sm:text-right">
                      <p className="font-mono text-lg font-bold text-primary-700">{r.code}</p>
                      <p className="font-semibold text-slate-900">{formatCurrency(r.total)}</p>
                    </div>
                    <Button size="sm" variant="outline" isLoading={busyId === r.id} onClick={() => cancel(r)}>Cancel</Button>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {data.alerts.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 font-semibold text-slate-900">Back-in-stock alerts</h2>
          <Card padding="p-0">
            <ul className="divide-y divide-slate-100">
              {data.alerts.map((alert) => (
                <li key={alert.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <span><Link to={`/medicines/${alert.medicine.id}`} className="font-medium text-slate-800 hover:text-primary-600">{alert.medicine.name}</Link> <span className="text-slate-500">at {alert.pharmacy.name}</span></span>
                  <Button size="sm" variant="ghost" isLoading={busyId === alert.id} onClick={() => act(alert.id, () => customerService.deleteAlert(alert.inventoryId), "Alert removed.")}>Remove</Button>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}

      {past.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 font-semibold text-slate-900">History</h2>
          <Card padding="p-0">
            <ul className="divide-y divide-slate-100">
              {past.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{r.quantity} × {r.medicine.name}</p>
                    <p className="text-xs text-slate-500">{r.pharmacy.name} · {formatDateTime(r.createdAt)} · {r.code}</p>
                    {r.cancelReason && <p className="text-xs text-slate-500">Reason: {r.cancelReason}</p>}
                  </div>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}
    </div>
  );
}
