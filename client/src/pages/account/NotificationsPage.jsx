import { useNavigate } from "react-router-dom";
import { Bell, CalendarCheck, PackageCheck, UserRound } from "lucide-react";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import PageHeader from "../../components/common/PageHeader";
import { NOTIFICATIONS_READ_EVENT } from "../../hooks/useUnreadCount";
import useLoad from "../../hooks/useLoad";
import useNotifications from "../../hooks/useNotifications";
import { accountService } from "../../services";
import { timeAgo } from "../../utils/formatters";

const ICONS = { RESERVATION: CalendarCheck, STOCK: PackageCheck, ACCOUNT: UserRound };

export default function NotificationsPage() {
  const { data, error, isLoading, reload } = useLoad(accountService.listNotifications);
  const { pushToast } = useNotifications();
  const navigate = useNavigate();

  const mark = async (request) => {
    try {
      await request();
      window.dispatchEvent(new Event(NOTIFICATIONS_READ_EVENT));
      reload();
    } catch (requestError) {
      pushToast({ type: "error", message: requestError.message });
    }
  };

  const open = (item) => {
    if (!item.readAt) mark(() => accountService.markRead(item.id));
    if (item.link) navigate(item.link);
  };

  if (isLoading) return <LoadingSpinner fullPage label="Loading notifications..." />;
  if (error && !data) return <ErrorState description={error} onRetry={reload} />;

  return (
    <div className="container-page max-w-3xl py-8">
      <PageHeader title="Notifications" action={data.unread > 0 && <Button size="sm" variant="outline" onClick={() => mark(accountService.markAllRead)}>Mark all as read</Button>} />
      <Card padding="p-0" className="overflow-hidden">
        {data.items.length === 0 ? <EmptyState icon={Bell} title="No notifications yet." /> : (
          <ul className="divide-y divide-slate-100">
            {data.items.map((item) => {
              const Icon = ICONS[item.type] || Bell;
              return (
                <li key={item.id}>
                  <button type="button" onClick={() => open(item)} className={`flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-slate-50 ${item.readAt ? "" : "bg-primary-50/60"}`}>
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
                    <span className="flex-1">
                      <span className={`block text-sm text-slate-900 ${item.readAt ? "font-medium" : "font-bold"}`}>{item.title}{!item.readAt && <span className="sr-only"> (unread)</span>}</span>
                      <span className="block text-sm text-slate-600">{item.message}</span>
                    </span>
                    <span className="shrink-0 text-xs text-slate-500">{timeAgo(item.createdAt)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
