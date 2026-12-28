import { Navigate } from "react-router-dom";
import { Clock3 } from "lucide-react";
import Button from "../common/Button";
import Card from "../common/Card";
import EmptyState from "../common/EmptyState";
import ErrorState from "../common/ErrorState";
import LoadingSpinner from "../common/LoadingSpinner";
import useAuth from "../../hooks/useAuth";
import useLoad from "../../hooks/useLoad";
import { portalService } from "../../services";

/** Sends new pharmacies to fill in their details, then shows a waiting screen until approval. */
export default function ApprovedPharmacy({ children }) {
  const { user, refreshUser } = useAuth();
  const { data, error, isLoading, reload } = useLoad(portalService.getProfile);

  if (isLoading) return <LoadingSpinner fullPage />;
  if (error && !data) return <ErrorState description={error} onRetry={reload} />;
  if (!data.pharmacy) return <Navigate to="/pharmacy/details" replace />;
  if (user.status !== "ACTIVE") {
    return (
      <Card>
        <EmptyState
          icon={Clock3}
          title="Waiting for approval"
          description={`${data.pharmacy.name} is saved. An administrator needs to approve your account before customers can see it.`}
          action={<Button variant="outline" onClick={refreshUser}>Check again</Button>}
        />
      </Card>
    );
  }
  return children;
}
