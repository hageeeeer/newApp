import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { getNotification } from "./apis/get-notification.api"
import { getNotificationCount } from "./apis/get-notify-count.api"
import { markAllRead, markNotifyRead } from "./apis/mark-notify-read.api"
import { timeAgo } from "../../utils/timeago"
import Loading from "../../Componenets/Loading"
import "./Notification.css"

type NotifyIconName = "like" | "comment" | "follow" | "default"

function NotifyIcon({ name }: { name: NotifyIconName }) {
  if (name === "like") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.6 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z" /></svg>
  if (name === "comment") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8Z" /></svg>
  if (name === "follow") return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 8v6m3-3h-6" /></svg>
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" /></svg>
}

function notificationKind(type: string): NotifyIconName {
  const value = type.toLowerCase()
  if (value.includes("like")) return "like"
  if (value.includes("comment")) return "comment"
  if (value.includes("follow")) return "follow"
  return "default"
}

function notificationVerb(type: string) {
  const kind = notificationKind(type)
  if (kind === "like") return "liked your post"
  if (kind === "comment") return "commented on your post"
  if (kind === "follow") return "started following you"
  return type.replaceAll("_", " ")
}

export default function Notification() {
  const [unreadOnly, setUnreadOnly] = useState(false)

  const { data, isLoading, isError } = useQuery({ queryKey: ["notify", unreadOnly], queryFn: () => getNotification(unreadOnly) })
  const { data: countData } = useQuery({ queryKey: ["notifyCount"], queryFn: getNotificationCount })

  const q = useQueryClient()
  const { mutate: mutateOne } = useMutation({
    mutationFn: markNotifyRead,
    onSuccess: () => {
      q.invalidateQueries({ queryKey: ['notify'] })
      q.invalidateQueries({ queryKey: ['notifyCount'] })
    }
  })

  const { mutate: mutateAll } = useMutation({
    mutationFn: markAllRead,
    onSuccess: () => {
      q.invalidateQueries({ queryKey: ['notify'] })
      q.invalidateQueries({ queryKey: ['notifyCount'] })
    }
  })




  if (isLoading) return <div className="notification-loading"><Loading /></div>

  const notifications = data?.data.notifications ?? []
  const unreadCount = countData?.data.unreadCount ?? 0

  return (
    <section className="notification-page" aria-labelledby="notifications-title">
      <header className="notification-heading">
        <div>
          <h1 id="notifications-title">Notifications</h1>
          <p>Realtime updates for likes, comments, shares, and follows.</p>
        </div>
        <button className="notification-read-all" onClick={() => mutateAll()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6M4 6l5 5" /></svg>
          {"Mark all as read"}
        </button>
      </header>

      <div className="notification-toolbar" role="tablist" aria-label="Notification filter">
        <button role="tab" aria-selected={!unreadOnly} className={!unreadOnly ? "selected" : ""} onClick={() => setUnreadOnly(false)}>All</button>
        <button role="tab" aria-selected={unreadOnly} className={unreadOnly ? "selected" : ""} onClick={() => setUnreadOnly(true)}>Unread <span>{unreadCount}</span></button>
      </div>

      <div className="notification-list">
        {isError ? <p className="notification-empty">Couldn't load notifications. Please try again.</p> : notifications.length === 0 ? (
          <p className="notification-empty">{unreadOnly ? "You're all caught up." : "No notifications yet."}</p>
        ) : notifications.map((notification) => {
          const kind = notificationKind(notification.type)
          const actor = notification.actor
          const isFollow = kind === "follow"
          const destination = isFollow ? `/profile/${actor._id}` : `/PostDetails/${notification.entityId}`
          return (
            <article key={notification._id} className={`notification-item${notification.isRead ? " is-read" : " is-unread"}`}>
              <Link to={destination} className="notification-avatar-link" aria-label={`View ${actor.name}'s profile`}>
                <img className="notification-avatar" src={actor.photo} alt="" />
                <span className={`notification-type-icon ${kind}`}><NotifyIcon name={kind} /></span>
              </Link>
              <div className="notification-copy">
                <p><Link to={`/profile/${actor._id}`} className="notification-actor">{actor.name}</Link> {notificationVerb(notification.type)}</p>
                {!notification.isRead && <button className="notification-mark-read" onClick={() => mutateOne(notification._id)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>Mark as read
                </button>}
              </div>
              <time className="notification-time" dateTime={notification.createdAt}>{timeAgo(notification.createdAt)}</time>
              {!notification.isRead && <span className="notification-unread-dot" aria-label="Unread" />}
            </article>
          )
        })}
      </div>
    </section>
  )
}
