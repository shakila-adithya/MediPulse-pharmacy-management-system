import { Link } from "react-router-dom";
import { Building2, CalendarCheck, CalendarClock, Pill, UserCheck, Users } from "lucide-react";
import Card from "../../components/common/Card";
import ErrorState from "../../components/common/ErrorState";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import useLoad from "../../hooks/useLoad";
import { adminService } from "../../services";
import ActivityList from "./ActivityList";

export default function AdminOverviewPage() {
  const { data, error, isLoading, reload } = useLoad(adminService.getSummary);
  if (isLoading) return <LoadingSpinner fullPage label="Loading dashboard..." />;
  if (error && !data) return <ErrorState description={error} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Administration" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatTile icon={UserCheck} label="Waiting for approval" value={data.pendingApprovals} to="/admin/users?status=PENDING_APPROVAL" tone="bg-warning-50 text-warning-600" />
        <StatTile icon={Users} label="Customers" value={data.customers} to="/admin/users?accountType=CUSTOMER" />
        <StatTile icon={Building2} label="Active pharmacies" value={data.pharmacies} to="/admin/pharmacies" tone="bg-teal-50 text-teal-600" />
        <StatTile icon={Pill} label="Medicines in catalogue" value={data.medicines} to="/admin/medicines" />
        <StatTile icon={CalendarClock} label="Active reservations" value={data.activeReservations} tone="bg-info-50 text-info-600" />
        <StatTile icon={CalendarCheck} label="Completed reservations" value={data.completedReservations} tone="bg-success-50 text-success-600" />
      </div>
      <Card padding="p-0" className="mt-6">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Recent activity</h2>
          <Link to="/admin/activity" className="text-sm font-semibold text-primary-600 hover:text-primary-700">See all</Link>
        </div>
        <ActivityList items={data.activity} />
      </Card>
    </>
  );
}
