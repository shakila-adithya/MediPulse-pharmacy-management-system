import Card from "../../components/common/Card";
import ErrorState from "../../components/common/ErrorState";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import PageHeader from "../../components/common/PageHeader";
import useLoad from "../../hooks/useLoad";
import { adminService } from "../../services";
import ActivityList from "./ActivityList";

export default function ActivityPage() {
  const { data, error, isLoading, reload } = useLoad(adminService.listActivity);
  if (isLoading) return <LoadingSpinner fullPage label="Loading activity..." />;
  if (error && !data) return <ErrorState description={error} onRetry={reload} />;
  return (
    <>
      <PageHeader title="Activity" description="The latest 200 actions by pharmacies and administrators." />
      <Card padding="p-0"><ActivityList items={data} /></Card>
    </>
  );
}
