"use client"

import { useState, useMemo } from "react"
import { Bell, CheckCheck, CalendarDays, FileText, Clock, Megaphone, Settings, Check, Trash2 } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { api, type Notification } from "@/lib/api"
import { toast } from "sonner"

function getNotificationIcon(type: string) {
  switch (type) {
    case "leave":
      return <CalendarDays className="h-4 w-4" />
    case "document":
      return <FileText className="h-4 w-4" />
    case "attendance":
      return <Clock className="h-4 w-4" />
    case "announcement":
      return <Megaphone className="h-4 w-4" />
    default:
      return <Settings className="h-4 w-4" />
  }
}

function getNotificationColor(type: string) {
  switch (type) {
    case "leave":
      return "bg-blue-500/10 text-blue-500"
    case "document":
      return "bg-green-500/10 text-green-500"
    case "attendance":
      return "bg-orange-500/10 text-orange-500"
    case "announcement":
      return "bg-purple-500/10 text-purple-500"
    default:
      return "bg-muted text-muted-foreground"
  }
}

function formatTimeAgo(dateString: string) {
  const date = new Date(dateString)
  const now = new Date(2026, 0, 8, 12, 0, 0) // Mock current time
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 60) return `il y a ${diffMins}m`
  if (diffHours < 24) return `il y a ${diffHours}h`
  if (diffDays < 7) return `il y a ${diffDays}j`
  return date.toLocaleDateString('fr-FR')
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [filter, setFilter] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    let mounted = true
    async function load() {
      setIsLoading(true)
      try {
        const res = await api.notifications.getNotifications()
        if (!mounted) return
        setNotifications(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  const filteredNotifications = useMemo(() => {
    if (filter === "all") return notifications
    if (filter === "unread") return notifications.filter((n) => !n.read)
    return notifications.filter((n) => n.type === filter)
  }, [notifications, filter])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAsRead = async (id: string) => {
    try {
      await api.notifications.markAsRead(id)
      setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)))
    } catch (err) {
      console.error(err)
      toast.error("Impossible de marquer la notification comme lue")
    }
  }

  const markAllAsRead = async () => {
    try {
      await api.notifications.markAllAsRead('')
      setNotifications(notifications.map((n) => ({ ...n, read: true })))
      toast.success("Toutes les notifications marquées comme lues")
    } catch (err) {
      console.error(err)
      toast.error("Impossible de marquer toutes les notifications comme lues")
    }
  }

  const deleteNotification = async (id: string) => {
    try {
      await api.notifications.deleteNotification(id)
      setNotifications(notifications.filter((n) => n.id !== id))
      toast.success("Notification supprimée")
    } catch (err) {
      console.error(err)
      toast.error("Impossible de supprimer la notification")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground">Restez informé des alertes et annonces du système</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllAsRead}>
            <CheckCheck className="mr-2 h-4 w-4" />
            Marquer tout comme lu
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total</CardDescription>
            <CardTitle className="text-3xl">{notifications.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Unread</CardDescription>
            <CardTitle className="text-3xl text-primary">{unreadCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Leave Related</CardDescription>
            <CardTitle className="text-3xl">{notifications.filter((n) => n.type === "leave").length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Announcements</CardDescription>
            <CardTitle className="text-3xl">{notifications.filter((n) => n.type === "announcement").length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Notifications List */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>All Notifications</CardTitle>
            <Tabs value={filter} onValueChange={setFilter}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="unread">
                  Unread
                  {unreadCount > 0 && (
                    <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 text-xs">
                      {unreadCount}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="leave">Leave</TabsTrigger>
                <TabsTrigger value="announcement">Announcements</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {filteredNotifications.length === 0 ? (
              <div className="text-center py-12">
                <Bell className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No notifications found</p>
              </div>
            ) : (
              filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-4 p-4 rounded-lg transition-colors ${
                    !notification.read ? "bg-primary/5" : "bg-muted/30 hover:bg-muted/50"
                  }`}
                >
                  <div
                    className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${getNotificationColor(notification.type)}`}
                  >
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium">{notification.title}</p>
                      <Badge variant="outline" className="capitalize text-xs">
                        {notification.type}
                      </Badge>
                      {!notification.read && <span className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-muted-foreground">{formatTimeAgo(notification.createdAt)}</span>
                      {notification.link && (
                        <Link href={notification.link} className="text-xs text-primary hover:underline">
                          View details
                        </Link>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {!notification.read && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => markAsRead(notification.id)}
                        title="Mark as read"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteNotification(notification.id)}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
