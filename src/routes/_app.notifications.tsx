import { createFileRoute } from "@tanstack/react-router";
import { Bell, Mail, Megaphone, Calendar, Building2, MessageSquare, Heart, BarChart3, Users, Check } from "lucide-react";
import { notifications } from "@/lib/mock";

export const Route = createFileRoute("/_app/notifications")({
  head: () => ({ meta: [{ title: "Notifications — Edu_Connect" }, { name: "description", content: "Stay updated with important alerts and activity." }] }),
  component: Notifications,
});

const iconMap: any = { college: Building2, message: MessageSquare, heart: Heart, predict: BarChart3, calendar: Calendar, users: Users, bell: Bell };
const colorMap: any = { Recommendation: "bg-violet-100 text-violet-600", Message: "bg-emerald-100 text-emerald-600", Update: "bg-rose-100 text-rose-600", Prediction: "bg-amber-100 text-amber-600", Reminder: "bg-sky-100 text-sky-600", System: "bg-muted text-muted-foreground" };

function Notifications() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-3">
          <div className="size-12 rounded-2xl bg-accent text-primary grid place-items-center"><Bell className="size-5" /></div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">Notifications</h1>
            <p className="text-muted-foreground text-sm mt-1">Stay updated with important alerts and activity.</p>
          </div>
        </div>
        <button className="text-sm text-primary font-medium flex items-center gap-1"><Check className="size-4" /> Mark all as read</button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[["All",12],["Unread",3],["Updates"],["Messages"],["Reminders"],["System"]].map(([l,n],i)=>(
          <button key={l as string} className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition ${i===0 ? "gradient-brand text-white shadow-glow" : "border border-border hover:bg-accent"}`}>
            {l} {n && <span className={`text-xs px-1.5 rounded-full ${i===0 ? "bg-white/20" : "bg-muted"}`}>{n}</span>}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <ul className="space-y-3">
          {notifications.map(n => {
            const Icon = iconMap[n.icon] || Bell;
            return (
              <li key={n.id} className={`bg-card rounded-2xl border p-4 shadow-soft flex gap-4 ${n.unread ? "border-primary/30 bg-accent/20" : "border-border"}`}>
                <div className={`size-11 rounded-xl grid place-items-center ${colorMap[n.type] || colorMap.System}`}><Icon className="size-5" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold">{n.title}</div>
                      <div className="text-sm text-muted-foreground mt-0.5">{n.body}</div>
                      <span className="text-[10px] mt-2 inline-block px-2 py-0.5 rounded-md bg-muted text-muted-foreground font-medium">{n.type}</span>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap flex items-center gap-2">{n.time} {n.unread && <span className="size-2 rounded-full bg-primary" />}</div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="space-y-4">
          <div className="bg-card rounded-2xl border border-border p-5 shadow-soft">
            <div className="flex items-center justify-between mb-4"><h3 className="font-semibold">Notification Summary</h3><span className="text-xs text-muted-foreground">This Week</span></div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { i: Bell, l: "Total", v: 12, c: "bg-violet-100 text-violet-600", d: "↑ 20% more" },
                { i: Mail, l: "Messages", v: 4, c: "bg-emerald-100 text-emerald-600", d: "↑ 10% more" },
                { i: Megaphone, l: "Updates", v: 5, c: "bg-amber-100 text-amber-600", d: "↑ 25% more" },
                { i: Calendar, l: "Reminders", v: 3, c: "bg-sky-100 text-sky-600", d: "↓ 10% less" },
              ].map(s=>(
                <div key={s.l} className="rounded-xl border border-border p-3">
                  <div className={`size-9 rounded-lg grid place-items-center ${s.c}`}><s.i className="size-4" /></div>
                  <div className="text-2xl font-bold mt-2">{s.v}</div>
                  <div className="text-xs text-muted-foreground">{s.l}</div>
                  <div className="text-[10px] text-success mt-1">{s.d}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-border p-5 shadow-soft">
            <div className="flex items-center justify-between mb-3"><h3 className="font-semibold">Suggested For You</h3><button className="text-xs text-primary">View All</button></div>
            <ul className="space-y-3">
              {[["PSG College of Technology","Coimbatore, Tamil Nadu","View College"],["BITS Pilani","Pilani, Rajasthan","View College"],["Upcoming Webinar","All about private engineering colleges","Register Now"]].map(([t,s,b])=>(
                <li key={t as string} className="flex items-center gap-3">
                  <div className="size-10 rounded-lg gradient-brand shrink-0" />
                  <div className="flex-1 min-w-0"><div className="font-medium text-sm truncate">{t as string}</div><div className="text-xs text-muted-foreground truncate">{s as string}</div></div>
                  <button className="px-3 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-accent shrink-0">{b as string}</button>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl p-5 gradient-brand text-white shadow-glow">
            <h3 className="font-semibold">Never miss an important update!</h3>
            <p className="text-xs opacity-90 mt-1">Turn on push notifications for instant alerts.</p>
            <button className="mt-4 w-full bg-white text-primary py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2"><Bell className="size-4" /> Enable Notifications</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
