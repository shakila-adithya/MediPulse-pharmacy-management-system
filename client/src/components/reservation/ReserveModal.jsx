import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import Button from "../common/Button";
import FormError from "../common/FormError";
import Modal from "../common/Modal";
import { customerService } from "../../services";
import { formatCurrency } from "../../utils/formatters";

const MAX_QUANTITY = 10;

export default function ReserveModal({ medicine, pharmacy, inventory, onClose, onReserved }) {
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const max = Math.min(MAX_QUANTITY, inventory.stock);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      onReserved(await customerService.reserve(inventory.id, quantity));
    } catch (requestError) {
      setError(requestError.fields?.quantity || requestError.message);
      setIsSaving(false);
    }
  };

  const stepper = "flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40";

  return (
    <Modal title={`Reserve ${medicine.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <FormError>{error}</FormError>
        <div className="text-sm">
          <p className="font-semibold text-slate-900">{pharmacy.name}</p>
          <p className="text-slate-500">{pharmacy.address}</p>
          <p className="text-slate-500">Open {pharmacy.openingHours.open} - {pharmacy.openingHours.close}</p>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700">Quantity</p>
            <p className="text-xs text-slate-500">Up to {max}</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" className={stepper} aria-label="Fewer" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}><Minus className="h-4 w-4" /></button>
            <output className="w-8 text-center text-lg font-bold text-slate-900" aria-label="Quantity">{quantity}</output>
            <button type="button" className={stepper} aria-label="More" disabled={quantity >= max} onClick={() => setQuantity(quantity + 1)}><Plus className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-sm text-slate-500">Pay at the pharmacy</span>
          <span className="text-xl font-bold text-slate-900">{formatCurrency(inventory.price * quantity)}</span>
        </div>
        {medicine.requiresPrescription && (
          <p className="rounded-lg bg-info-50 px-3 py-2 text-sm text-info-700">This medicine needs a prescription. Bring it with you, or the pharmacy cannot hand it over.</p>
        )}
        <p className="text-xs text-slate-500">The pharmacy has 24 hours to confirm. Once confirmed, you have 48 hours to collect.</p>
        <Button type="submit" fullWidth isLoading={isSaving}>Reserve</Button>
      </form>
    </Modal>
  );
}
