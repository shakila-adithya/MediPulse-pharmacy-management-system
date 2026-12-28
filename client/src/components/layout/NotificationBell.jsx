import { Link } from "react-router-dom";
import { Bell } from "lucide-react";

export default function NotificationBell({ unread }) {
  return (
    <Link to="/notifications" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100">
      <Bell className="h-5 w-5" />
      {unread > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-danger-600 px-1 text-[0.65rem] font-bold text-white">{unread > 9 ? "9+" : unread}</span>
      )}
    </Link>
  );
}
