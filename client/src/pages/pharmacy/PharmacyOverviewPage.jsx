import { Link } from "react-router-dom";
import { AlertTriangle, Banknote, Boxes, CalendarClock, PackageCheck, XCircle } from "lucide-react";
import Card from "../../components/common/Card";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import StatusBadge from "../../components/common/StatusBadge";
import useLoad from "../../hooks/useLoad";
import { portalService } from "../../services";
import { formatCurrency, formatDate, timeAgo } from "../../utils/formatters";

export default function PharmacyOverviewPage() {
  const { data, error, isLoading, reload } = useLoad(portalService.getSummary);
  if (isLoading) return <LoadingSpinner fullPage label="Loading your dashboard..." />;
  if (error && !data) return <ErrorState description={error} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Pharmacy Overview" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatTile icon={CalendarClock} label="Waiting for you to confirm" value={data.pending} to="/pharmacy/reservations" tone="bg-warning-50 text-warning-600" />
        <StatTile icon={PackageCheck} label="Waiting to be collected" value={data.toCollect} to="/pharmacy/reservations" tone="bg-teal-50 text-teal-600" />
        <StatTile icon={Banknote} label="Collected, last 30 days" value={formatCurrency(data.revenue30Days)} tone="bg-success-50 text-success-600" />
        <StatTile icon={Boxes} label="Medicines listed" value={data.totalMedicines} to="/pharmacy/inventory" />
        <StatTile icon={AlertTriangle} label="Low stock" value={data.lowStock} to="/pharmacy/inventory?show=low-stock" tone="bg-warning-50 text-warning-600" />
        <StatTile icon={XCircle} label="No stock left" value={data.outOfStock} to="/pharmacy/inventory?show=out-of-stock" tone="bg-danger-50 text-danger-600" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card padding="p-0">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Latest reservations</h2>
            <Link to="/pharmacy/reservations" className="text-sm font-semibold text-primary-600 hover:text-primary-700">See all</Link>
          </div>
          {data.recentReservations.length === 0 ? <EmptyState title="No reservations yet." /> : (
            <ul className="divide-y divide-slate-100">
              {data.recentReservations.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <div><p className="font-medium text-slate-800">{r.quantity} × {r.medicine.name}</p><p className="text-xs text-slate-500">{r.customer.fullName} · {timeAgo(r.createdAt)}</p></div>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card padding="p-0">
          <h2 className="border-b border-slate-100 px-5 py-4 font-semibold text-slate-900">Expired or expiring within 30 days</h2>
          {data.expiring.length === 0 ? <EmptyState title="Nothing is close to expiry." /> : (
            <ul className="divide-y divide-slate-100">
              {data.expiring.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <div><p className="font-medium text-slate-800">{item.medicine.name}</p><p className="text-xs text-slate-500">{item.stock} in stock</p></div>
                  <span className={`font-semibold ${item.isExpired ? "text-danger-700" : "text-warning-700"}`}>{item.isExpired ? "Expired " : ""}{formatDate(item.expiryDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
