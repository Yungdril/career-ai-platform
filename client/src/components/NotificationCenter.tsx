import { Bell, CheckCheck, Inbox } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const notificationListInput = { limit: 8 } as const;

export default function NotificationCenter() {
  const utils = trpc.useUtils();
  const notifications = trpc.notifications.list.useQuery(notificationListInput, { refetchInterval: 60_000 });
  const unreadCount = trpc.notifications.unreadCount.useQuery(undefined, { refetchInterval: 60_000 });
  const markRead = trpc.notifications.markRead.useMutation({
    onSuccess: async () => {
      await Promise.all([utils.notifications.list.invalidate(), utils.notifications.unreadCount.invalidate()]);
    },
    onError: (error) => toast.error(error.message),
  });
  const markAllRead = trpc.notifications.markAllRead.useMutation({
    onSuccess: async () => {
      await Promise.all([utils.notifications.list.invalidate(), utils.notifications.unreadCount.invalidate()]);
    },
    onError: (error) => toast.error(error.message),
  });
  const unread = unreadCount.data?.count ?? 0;
  const items = notifications.data ?? [];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-full" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
          <Bell className="h-4 w-4" />
          {unread > 0 ? <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">{unread > 9 ? "9+" : unread}</span> : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between px-3 py-2">
          <DropdownMenuLabel className="px-0">Notifications</DropdownMenuLabel>
          {unread > 0 ? <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}><CheckCheck className="h-3.5 w-3.5" />Mark all read</Button> : null}
        </div>
        <DropdownMenuSeparator className="my-0" />
        {notifications.isLoading ? <div className="px-3 py-6 text-center text-sm text-muted-foreground">Loading updates...</div> : null}
        {!notifications.isLoading && notifications.isError ? <div className="px-3 py-6 text-center text-sm text-destructive">Could not load notifications.</div> : null}
        {!notifications.isLoading && !notifications.isError && items.length === 0 ? <div className="flex flex-col items-center gap-2 px-3 py-8 text-center text-sm text-muted-foreground"><Inbox className="h-5 w-5" /><p>You’re all caught up.</p></div> : null}
        {items.map((notification) => (
          <DropdownMenuItem key={notification.id} className={`items-start gap-3 px-3 py-3 ${notification.readAt ? "opacity-70" : "bg-accent/5"}`} onClick={() => !notification.readAt && markRead.mutate({ id: notification.id })}>
            <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${notification.readAt ? "bg-muted" : "bg-accent"}`} />
            <span className="min-w-0 space-y-1">
              <span className="block font-medium">{notification.title}</span>
              <span className="block whitespace-normal text-xs leading-5 text-muted-foreground">{notification.message}</span>
              <span className="block text-[11px] text-muted-foreground">{new Date(notification.createdAt).toLocaleString()}</span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
