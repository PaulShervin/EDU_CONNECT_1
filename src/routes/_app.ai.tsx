import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Send, Trash2, ChevronRight, MapPin, BookOpen, Wallet, GraduationCap } from "lucide-react";
import { RobotMascot } from "@/components/Mascots";

export const Route = createFileRoute("/_app/ai")({
  head: () => ({ meta: [{ title: "AI Assistant — Edu_Connect" }, { name: "description", content: "Ask anything about colleges, courses, placements and admissions." }] }),
  component: AI,
});

const prompts = ["Best CSE colleges in Tamil Nadu","Colleges under 2 lakhs fees","Top colleges with good placements","Difference between CSE and IT","What is the cutoff for VIT CSE?"];

function AI() {
  const [messages, setMessages] = useState([
    { from: "user", text: "What are the placement stats for CSE branch in PSG College of Technology?", time: "10:45 AM" },
    { from: "bot", text: "Here are the placement stats for CSE branch at PSG College of Technology (2024 Batch):", bullets: [["Average Package","₹8.2 LPA"],["Highest Package","₹52 LPA"],["Median Package","₹7.0 LPA"],["Placement Rate","91%"],["Top Recruiters","Microsoft, Amazon, Zoho, TCS, Infosys, Samsung, Deloitte"]], time: "10:45 AM" },
  ]);
  const [input, setInput] = useState("");

  const send = () => {
    if (!input.trim()) return;
    setMessages(m => [...m, { from: "user", text: input, time: "Now" }]);
    setInput("");
  };

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6">
      <div className="space-y-6">
        <div className="bg-card rounded-2xl p-5 border border-border shadow-soft flex items-center justify-between">
          <div className="flex items-center gap-3">
            <RobotMascot size={56} />
            <div>
              <h1 className="text-xl font-bold">AI Assistant</h1>
              <p className="text-xs text-muted-foreground">Your smart guide for everything college related.</p>
            </div>
          </div>
          <button className="px-3 py-2 rounded-xl border border-border text-sm flex items-center gap-2 hover:bg-accent"><Trash2 className="size-4" /> Clear Chat</button>
        </div>

        <div className="bg-card rounded-2xl p-6 border border-border shadow-soft space-y-6">
          <div className="flex items-center gap-6">
            <RobotMascot size={120} />
            <div>
              <h2 className="text-2xl font-bold">Hey Arjun! 👋</h2>
              <p className="text-sm text-muted-foreground">I'm your AI Assistant. Ask me anything about <span className="text-gradient-brand font-medium">colleges, courses, admissions, placements, exams or campus life.</span></p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { i: GraduationCap, t: "College Insights", d: "Get detailed info about colleges & campuses" },
              { i: Sparkles, t: "Compare & Recommend", d: "Compare colleges and get personalized suggestions" },
              { i: BookOpen, t: "Admissions Guidance", d: "Cutoffs, eligibility, exams, counselling & more" },
              { i: Wallet, t: "Placements & Campus Life", d: "Average packages, companies, hostels, fests & more" },
            ].map(c=>(
              <div key={c.t} className="rounded-2xl border border-border p-4 hover:border-primary/40 transition cursor-pointer">
                <div className="size-10 rounded-xl bg-accent text-primary grid place-items-center"><c.i className="size-5" /></div>
                <div className="font-semibold text-sm mt-3">{c.t}</div>
                <div className="text-xs text-muted-foreground mt-1">{c.d}</div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {messages.map((m,i)=>(
              <div key={i} className={`flex gap-3 ${m.from==="user" ? "justify-end" : ""}`}>
                {m.from === "bot" && <RobotMascot size={36} floating={false} />}
                <div className={`max-w-[80%] rounded-2xl p-4 text-sm ${m.from === "user" ? "gradient-brand text-white" : "bg-accent/50"}`}>
                  <div>{m.text}</div>
                  {m.bullets && (
                    <ul className="mt-2 space-y-1 text-sm">
                      {m.bullets.map(([k,v]:any)=>(
                        <li key={k}>• <strong>{k}:</strong> {v}</li>
                      ))}
                    </ul>
                  )}
                  <div className={`text-[10px] mt-2 ${m.from === "user" ? "opacity-70" : "text-muted-foreground"}`}>{m.time}</div>
                </div>
                {m.from === "user" && <div className="size-9 rounded-full gradient-brand text-white grid place-items-center text-sm font-semibold shrink-0">A</div>}
              </div>
            ))}
          </div>

          <div className="relative">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask anything..."
              rows={2}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              className="w-full p-4 pr-14 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-ring/30 text-sm resize-none"
            />
            <button onClick={send} className="absolute bottom-3 right-3 size-10 rounded-xl gradient-brand text-white grid place-items-center shadow-glow"><Send className="size-4" /></button>
          </div>
          <p className="text-center text-xs text-muted-foreground">AI responses may not always be 100% accurate. Please verify important information.</p>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
          <div className="flex items-center gap-2 mb-3"><Sparkles className="size-4 text-primary" /><h3 className="font-semibold">Suggested Prompts</h3></div>
          <div className="space-y-2">
            {prompts.map(p=>(
              <button key={p} onClick={()=>setInput(p)} className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl border border-border text-left text-sm hover:bg-accent transition">
                {p} <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2"><Sparkles className="size-4 text-primary" /><h3 className="font-semibold">Your Context</h3></div>
            <button className="text-xs text-primary">Edit</button>
          </div>
          <ul className="space-y-3 text-sm">
            {[
              { i: BookOpen, l: "Interested In", v: "CSE, AI & ML" },
              { i: MapPin, l: "Preferred Location", v: "Tamil Nadu" },
              { i: GraduationCap, l: "Exam", v: "JEE Main 2024" },
              { i: Wallet, l: "Budget", v: "Under ₹2 Lakhs/Year" },
            ].map(c=>(
              <li key={c.l} className="flex gap-3">
                <div className="size-9 rounded-lg bg-accent text-primary grid place-items-center shrink-0"><c.i className="size-4" /></div>
                <div><div className="text-xs text-muted-foreground">{c.l}</div><div className="font-medium">{c.v}</div></div>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
          <h3 className="font-semibold mb-3">Recent Chats</h3>
          <ul className="space-y-2 text-sm">
            {[["Placement stats for PSG Tech CSE","10:45 AM"],["Best colleges for AI & ML","Yesterday"],["VIT vs SSN vs PSG Tech","2 days ago"],["Colleges with good hostel life","3 days ago"]].map(([t,d])=>(
              <li key={t as string} className="flex items-center justify-between gap-2 py-1.5 border-b border-border last:border-0">
                <span className="truncate">{t}</span>
                <span className="text-xs text-muted-foreground shrink-0">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
