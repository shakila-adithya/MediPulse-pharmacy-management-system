import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { accountService } from "../services";

const POLL_MS = 30000;
export const NOTIFICATIONS_READ_EVENT = "medipulse:notifications-read";

/** Unread notifications: refreshed on page change, every 30 seconds, and after marking as read. */
export default function useUnreadCount(userId) {
  const [unread, setUnread] = useState(0);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    const refresh = () => {
      if (document.hidden) return;
      accountService.listNotifications().then((result) => { if (active) setUnread(result.unread); }).catch(() => {});
    };
    refresh();
    const timerId = window.setInterval(refresh, POLL_MS);
    window.addEventListener(NOTIFICATIONS_READ_EVENT, refresh);
    return () => {
      active = false;
      window.clearInterval(timerId);
      window.removeEventListener(NOTIFICATIONS_READ_EVENT, refresh);
    };
  }, [userId, pathname]);

  return unread;
}
