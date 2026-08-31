import React, { useState, useEffect } from 'react';
import { FileText, Layers, CheckCircle, Settings, Inbox, Clock, Loader, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import api from '../services/api';
import { toast } from 'sonner';

const formatRelativeTime = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${diffDays}d ago`;
};

export const NotificationsPage = () => {
  const { navigate, user } = useAuth();
  const [activeTab, setActiveTab] = useState("all");
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async (autoMarkRead = false) => {
    try {
      const res = await api.get('/notifications');
      if (res.data && res.data.success) {
        const list = res.data.data || [];
        setNotifications(list);

        if (autoMarkRead) {
          const hasUnread = list.some((n: any) => !n.read);
          if (hasUnread) {
            await api.patch('/notifications/read-all');
            setNotifications(list.map((n: any) => ({ ...n, read: true })));
            window.dispatchEvent(new Event('notifications-updated'));
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications(false);
  }, []);

  useEffect(() => {
    const handleUpdate = () => {
      fetchNotifications(false);
    };
    window.addEventListener('notifications-updated', handleUpdate);
    return () => {
      window.removeEventListener('notifications-updated', handleUpdate);
    };
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      toast.success("All notifications marked as read.");
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (err) {
      console.error("Failed to mark all as read:", err);
      toast.error("Failed to mark all as read.");
    }
  };

  const handleMarkSingleRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(notifications.map(item => (item._id === id || item.id === id) ? { ...item, read: true } : item));
      toast.success("Notification marked as read.");
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
      toast.error("Failed to mark notification as read.");
    }
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(notifications.filter(item => item._id !== id && item.id !== id));
      toast.success("Notification deleted.");
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (err) {
      console.error("Failed to delete notification:", err);
      toast.error("Failed to delete notification.");
    }
  };

  const handleClearAll = async () => {
    try {
      await api.delete('/notifications');
      setNotifications([]);
      toast.success("All notifications cleared.");
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (err) {
      console.error("Failed to clear notifications:", err);
      toast.error("Failed to clear notifications.");
    }
  };

  const handleNotificationClick = async (n: any) => {
    if (!n.read) {
      try {
        await api.patch(`/notifications/${n._id || n.id}/read`);
        setNotifications(notifications.map(item => (item._id === n._id || item.id === n.id) ? { ...item, read: true } : item));
        window.dispatchEvent(new Event('notifications-updated'));
      } catch (err) {
        console.error("Failed to mark notification as read:", err);
      }
    }

    if (n.type === 'policy') {
      if (user?.role === 'government' || user?.role === 'admin') {
        navigate('policy-management');
      } else {
        navigate('policy-search');
      }
    } else if (n.type === 'scheme') {
      navigate('scheme-management');
    } else if (n.type === 'eligibility') {
      navigate('eligibility-checker');
    }
  };

  const tabs = [
    { id: "all", label: "All", count: notifications.length },
    { id: "policy", label: "Policies", count: notifications.filter(n => n.type === "policy").length },
    { id: "scheme", label: "Schemes", count: notifications.filter(n => n.type === "scheme").length },
    { id: "system", label: "System", count: notifications.filter(n => n.type === "system").length },
  ];

  const filtered = activeTab === "all" ? notifications : notifications.filter(n => n.type === activeTab);

  const typeConfig: Record<string, { icon: React.ComponentType<{ size?: number; className?: string }>; color: string; bg: string }> = {
    policy: { icon: FileText, color: "text-[#2F6F5E]", bg: "bg-[#E7F3EF]" },
    scheme: { icon: Layers, color: "text-[#D4A373]", bg: "bg-[#FDF3E7]" },
    eligibility: { icon: CheckCircle, color: "text-blue-500", bg: "bg-blue-50" },
    system: { icon: Settings, color: "text-[#6B8C82]", bg: "bg-[#F0F5F3]" },
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center flex flex-col items-center justify-center gap-2">
        <Loader className="animate-spin text-[#2F6F5E]" size={28} />
        <span className="text-sm text-[#6B8C82]">Loading notifications...</span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 text-left font-sans">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#1C3530]">Notifications</h2>
        <div className="flex gap-2">
          <Btn variant="ghost" size="sm" onClick={handleMarkAllRead}>Mark all as read</Btn>
          <Btn variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={handleClearAll}>Clear all</Btn>
        </div>
      </div>

      <Card className="p-1">
        <div className="flex gap-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer border-0 ${activeTab === t.id ? "bg-[#2F6F5E] text-white" : "text-[#6B8C82] hover:bg-[#F0F5F3] bg-transparent"}`}>
              {t.label}
              <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${activeTab === t.id ? "bg-white/20" : "bg-[#E7F3EF] text-[#2F6F5E]"}`}>{t.count}</span>
            </button>
          ))}
        </div>
      </Card>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#E7F3EF] flex items-center justify-center mx-auto mb-3"><Inbox size={24} className="text-[#2F6F5E]" /></div>
            <p className="font-medium text-[#1C3530] mb-1">No notifications</p>
            <p className="text-sm text-[#6B8C82]">You&apos;re all caught up!</p>
          </Card>
        ) : filtered.map(n => {
          const cfg = typeConfig[n.type] || typeConfig.system;
          const Icon = cfg.icon;
          return (
            <Card key={n._id || n.id} className={`p-4 transition-all cursor-pointer hover:shadow-sm ${!n.read ? "border-l-4 border-l-[#2F6F5E] border-t-[#2F6F5E]/10 border-r-[#2F6F5E]/10 border-b-[#2F6F5E]/10 bg-[#E7F3EF]/35" : ""}`} onClick={() => handleNotificationClick(n)}>
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
                  <Icon size={18} className={cfg.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {!n.read && <span className="w-2 h-2 rounded-full bg-[#2F6F5E] flex-shrink-0 animate-pulse" />}
                      <p className={`text-sm min-w-0 truncate ${!n.read ? "font-bold text-[#1C3530]" : "font-medium text-[#6B8C82]"}`}>{n.title}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {!n.read && (
                        <button
                          title="Mark as Read"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkSingleRead(n._id || n.id);
                          }}
                          className="p-1 rounded-lg hover:bg-green-100 text-[#2F6F5E] transition-colors border-0 bg-transparent cursor-pointer"
                        >
                          <CheckCircle size={14} />
                        </button>
                      )}
                      <button
                        title="Delete Notification"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteNotification(n._id || n.id);
                        }}
                        className="p-1 rounded-lg hover:bg-red-100 text-red-500 transition-colors border-0 bg-transparent cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                      {n.priority === "high" && <Badge variant="danger">Urgent</Badge>}
                    </div>
                  </div>
                  <p className="text-xs text-[#6B8C82] mt-0.5 leading-relaxed">{n.message}</p>
                  <p className="text-[10px] text-[#A0B4AE] mt-1.5 flex items-center gap-1"><Clock size={10} className="flex-shrink-0" />{formatRelativeTime(n.createdAt)}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
