import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BellRing } from "lucide-react";
import Button from "../common/Button";
import ReserveModal from "./ReserveModal";
import useAuth from "../../hooks/useAuth";
import useNotifications from "../../hooks/useNotifications";
import { customerService } from "../../services";

/** "Reserve" when in stock, "Notify me" when not. */
export default function ReserveButton({ medicine, pharmacy, inventory, onReserved, label = "Reserve", ...buttonProps }) {
  const { user } = useAuth();
  const { pushToast } = useNotifications();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [alertState, setAlertState] = useState("idle");
  const canReserve = user?.accountType === "CUSTOMER";
  const title = canReserve ? undefined : "Only customer accounts can reserve";

  const requestAlert = async () => {
    setAlertState("saving");
    try {
      await customerService.createAlert(inventory.id);
      setAlertState("saved");
      pushToast({ type: "success", message: `We'll notify you when ${medicine.name} is back at ${pharmacy.name}.` });
    } catch (error) {
      setAlertState("idle");
      pushToast({ type: "error", message: error.message });
    }
  };

  if (inventory.status === "out-of-stock") {
    return (
      <Button {...buttonProps} variant="outline" icon={BellRing} disabled={!canReserve || alertState === "saved"} isLoading={alertState === "saving"} title={title} onClick={requestAlert}>
        {alertState === "saved" ? "Alert set" : "Notify me"}
      </Button>
    );
  }

  return (
    <>
      <Button {...buttonProps} disabled={!canReserve} title={title} onClick={() => setIsOpen(true)}>{label}</Button>
      {isOpen && (
        <ReserveModal
          medicine={medicine}
          pharmacy={pharmacy}
          inventory={inventory}
          onClose={() => setIsOpen(false)}
          onReserved={(reservation) => {
            setIsOpen(false);
            onReserved?.(reservation);
            pushToast({ type: "success", message: `Reserved. Your pickup code is ${reservation.code}.` });
            navigate("/reservations");
          }}
        />
      )}
    </>
  );
}
