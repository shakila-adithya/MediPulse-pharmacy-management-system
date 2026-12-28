import EmptyState from "../../components/common/EmptyState";
import { formatDateTime } from "../../utils/formatters";

export default function ActivityList({ items }) {
  if (!items.length) return <EmptyState title="No activity yet." />;
  return (
    <ul className="divide-y divide-slate-100">
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-4 px-5 py-3 text-sm">
          <span><span className="font-medium text-slate-800">{item.action}</span> <span className="text-slate-500">{item.detail}</span></span>
          <span className="text-xs text-slate-500">{item.actor} · {formatDateTime(item.createdAt)}</span>
        </li>
      ))}
    </ul>
  );
}
