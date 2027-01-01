import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LocateFixed } from "lucide-react";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import ErrorState from "../../components/common/ErrorState";
import FormError from "../../components/common/FormError";
import Input from "../../components/common/Input";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import PageHeader from "../../components/common/PageHeader";
import useAuth from "../../hooks/useAuth";
import useForm from "../../hooks/useForm";
import useLoad from "../../hooks/useLoad";
import useNotifications from "../../hooks/useNotifications";
import { portalService } from "../../services";
import { requestLocation } from "../../utils/location";

export default function PharmacyDetailsFormPage() {
  const { data, error, isLoading, reload } = useLoad(portalService.getProfile);
  if (isLoading) return <LoadingSpinner fullPage label="Loading pharmacy details..." />;
  if (error && !data) return <ErrorState description={error} onRetry={reload} />;
  return <DetailsForm pharmacy={data.pharmacy} />;
}

function DetailsForm({ pharmacy }) {
  const { user } = useAuth();
  const { pushToast } = useNotifications();
  const navigate = useNavigate();
  const [locationError, setLocationError] = useState("");
  const form = useForm({
    name: pharmacy?.name ?? "",
    city: pharmacy?.city ?? "",
    address: pharmacy?.address ?? "",
    phone: pharmacy?.phone ?? user.phone,
    email: pharmacy?.email ?? user.email,
    openTime: pharmacy?.openingHours.open ?? "08:00",
    closeTime: pharmacy?.openingHours.close ?? "20:00",
    lat: String(pharmacy?.lat ?? ""),
    lng: String(pharmacy?.lng ?? ""),
  });

  const submit = form.handleSubmit(async (values) => {
    const number = (value) => (value === "" ? undefined : Number(value));
    await portalService.saveProfile({ ...values, lat: number(values.lat), lng: number(values.lng) });
    pushToast({ type: "success", message: "Pharmacy details saved." });
    if (!pharmacy) navigate("/pharmacy");
  });

  const fillLocation = async () => {
    setLocationError("");
    try {
      const { lat, lng } = await requestLocation();
      form.setValues((previous) => ({ ...previous, lat: String(lat), lng: String(lng) }));
    } catch (requestError) {
      setLocationError(requestError.message);
    }
  };

  return (
    <>
      <PageHeader title="Pharmacy Details" description="This is what customers see on your public page." />
      <Card>
        <form onSubmit={submit} noValidate className="space-y-4">
          <FormError>{form.errors.form}</FormError>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Pharmacy Name" required {...form.field("name")} />
            <Input label="City" required {...form.field("city")} />
            <Input label="Address" className="sm:col-span-2" required {...form.field("address")} />
            <Input label="Phone" type="tel" required {...form.field("phone")} />
            <Input label="Email" type="email" required {...form.field("email")} />
            <Input label="Opens" type="time" required {...form.field("openTime")} />
            <Input label="Closes" type="time" hint="Use the same time for both if you never close" required {...form.field("closeTime")} />
            <Input label="Latitude" inputMode="decimal" placeholder="6.9147" required {...form.field("lat")} />
            <Input label="Longitude" inputMode="decimal" placeholder="79.8489" required {...form.field("lng")} />
          </div>
          <div>
            <Button size="sm" variant="outline" icon={LocateFixed} onClick={fillLocation}>I'm at the pharmacy, use this location</Button>
            {locationError && <p role="alert" className="mt-2 text-sm text-danger-700">{locationError}</p>}
          </div>
          <Button type="submit" isLoading={form.isSaving}>Save details</Button>
        </form>
      </Card>
    </>
  );
}
