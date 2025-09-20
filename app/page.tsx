import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";

/**
 * SubscriptionManagerPage.tsx
 * A single-file, production-minded subscription management UI built with React + Tailwind.
 * - Default export React component (works in Next.js app/page.tsx)
 * - Uses tailwind utility classes (ensure tailwind is installed)
 * - Uses framer-motion for micro-interactions
 * - Floating action icons (support, add, search) implemented
 * - Mock data + CRUD-like UI (local state) to be replaced with API calls
 *
 * Features implemented in this file:
 * - List of subscriptions with status tags (active/trial/paused/cancelled)
 * - Add / Edit modal
 * - Quick actions: pause, resume, cancel
 * - Search + Filter + Sort
 * - Small analytics cards: Monthly spend + Active count
 * - Floating icons: Add subscription, Chat/support, Quick search
 * - Accessibility notes (aria where relevant)
 *
 * How to use:
 * - Drop this file into your Next.js `app` or `pages` directory as `page.tsx` or import into a route.
 * - Ensure Tailwind and Framer Motion are installed:
 *    npm i framer-motion
 *    (tailwind already configured in your project)
 * - Replace mock data / action handlers with your API calls.
 */

type Subscription = {
  id: string;
  name: string;
  plan: string;
  price: number;
  currency?: string;
  status: "active" | "trial" | "paused" | "cancelled";
  nextBilling: string; // ISO date
  notes?: string;
};

const initialData: Subscription[] = [
  {
    id: "sub_001",
    name: "Figma Pro",
    plan: "Annual",
    price: 144,
    currency: "USD",
    status: "active",
    nextBilling: "2026-01-12",
  },
  {
    id: "sub_002",
    name: "Spotify",
    plan: "Monthly",
    price: 9.99,
    currency: "USD",
    status: "paused",
    nextBilling: "2025-10-01",
  },
  {
    id: "sub_003",
    name: "Notion",
    plan: "Team",
    price: 8,
    currency: "USD",
    status: "trial",
    nextBilling: "2025-09-29",
  },
];

export default function SubscriptionManagerPage() {
  const [items, setItems] = useState<Subscription[]>(initialData);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | Subscription["status"]>("all");
  const [sort, setSort] = useState<"nextBilling" | "price" | "name">("nextBilling");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Subscription | null>(null);

  const totals = useMemo(() => {
    const activeCount = items.filter((s) => s.status === "active").length;
    const monthlySpend = items
      .filter((s) => s.status === "active")
      .reduce((acc, cur) => acc + cur.price, 0);
    return { activeCount, monthlySpend };
  }, [items]);

  const filtered = useMemo(() => {
    let list = items.filter((s) => {
      if (filter !== "all" && s.status !== filter) return false;
      if (query && !`${s.name} ${s.plan}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });

    if (sort === "nextBilling") {
      list.sort((a, b) => +new Date(a.nextBilling) - +new Date(b.nextBilling));
    } else if (sort === "price") {
      list.sort((a, b) => a.price - b.price);
    } else {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [items, filter, query, sort]);

  function openAdd() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(sub: Subscription) {
    setEditing(sub);
    setModalOpen(true);
  }

  function saveSubscription(payload: Partial<Subscription>) {
    // simple create / update in local state. Replace with API calls.
    if (editing) {
      setItems((prev) => prev.map((p) => (p.id === editing.id ? { ...p, ...payload } as Subscription : p)));
    } else {
      const id = `sub_${Math.random().toString(36).slice(2, 9)}`;
      setItems((prev) => [{
        id,
        name: (payload.name as string) || "New Subscription",
        plan: (payload.plan as string) || "Monthly",
        price: (payload.price as number) || 0,
        currency: payload.currency || "USD",
        status: (payload.status as Subscription["status"]) || "active",
        nextBilling: payload.nextBilling || new Date().toISOString().slice(0, 10),
        notes: payload.notes || "",
      }, ...prev]);
    }
    setModalOpen(false);
  }

  function updateStatus(id: string, status: Subscription["status"]) {
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <header className="max-w-6xl mx-auto mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Subscription Manager</h1>
            <p className="text-sm text-slate-500">Track, pause, cancel and analyze subscriptions.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-white p-2 rounded-lg shadow">
              <input
                aria-label="Search subscriptions"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="outline-none text-sm w-48"
                placeholder="Search name or plan..."
              />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="text-sm"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="trial">Trial</option>
                <option value="paused">Paused</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="text-sm">
                <option value="nextBilling">Next billing</option>
                <option value="price">Price</option>
                <option value="name">Name</option>
              </select>
            </div>

            <button
              onClick={openAdd}
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg shadow hover:bg-indigo-700"
            >
              + Add
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Analytics + Controls */}
        <aside className="space-y-4">
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-4 rounded-2xl shadow">
            <h3 className="text-sm text-slate-500">Overview</h3>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <div className="text-2xl font-semibold">{totals.activeCount}</div>
                <div className="text-sm text-slate-500">Active subscriptions</div>
              </div>
              <div>
                <div className="text-2xl font-semibold">${totals.monthlySpend.toFixed(2)}</div>
                <div className="text-sm text-slate-500">Estimated monthly spend</div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white p-4 rounded-2xl shadow">
            <h4 className="text-sm text-slate-500">Quick Filters</h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {(["all", "active", "trial", "paused", "cancelled"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f as any)}
                  className={`px-3 py-1 rounded-full text-sm ${filter === f ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div className="bg-white p-4 rounded-2xl shadow">
            <h4 className="text-sm text-slate-500">Tips</h4>
            <ul className="mt-2 text-sm text-slate-600 space-y-1">
              <li>Enable reminders 7 days before billing</li>
              <li>Consolidate similar services to save money</li>
              <li>Pause unused plans instead of cancelling</li>
            </ul>
          </motion.div>
        </aside>

        {/* Middle column - list */}
        <section className="lg:col-span-2 space-y-4">
          <div className="bg-white p-4 rounded-2xl shadow">
            <h3 className="text-lg font-medium">Your subscriptions</h3>
            <div className="mt-4 grid gap-3">
              {filtered.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center font-semibold text-slate-700">{s.name[0]}</div>
                    <div>
                      <div className="font-medium">{s.name}</div>
                      <div className="text-sm text-slate-500">{s.plan} • Next: {s.nextBilling}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-medium">${s.price.toFixed(2)}</div>
                      <div className="text-sm text-slate-500">{s.currency || "USD"}</div>
                    </div>

                    <div>
                      <StatusBadge status={s.status} />
                    </div>

                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(s)} className="text-sm px-3 py-1 rounded-md bg-slate-100">Edit</button>
                      {s.status !== "cancelled" && (
                        <button
                          onClick={() => updateStatus(s.id, "cancelled")}
                          className="text-sm px-3 py-1 rounded-md bg-red-50 text-red-600"
                        >
                          Cancel
                        </button>
                      )}
                      {s.status === "active" ? (
                        <button onClick={() => updateStatus(s.id, "paused")} className="text-sm px-3 py-1 rounded-md bg-amber-50 text-amber-700">
                          Pause
                        </button>
                      ) : s.status === "paused" ? (
                        <button onClick={() => updateStatus(s.id, "active")} className="text-sm px-3 py-1 rounded-md bg-green-50 text-green-700">
                          Resume
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}

              {filtered.length === 0 && <div className="text-sm text-slate-500 p-6">No subscriptions match your filters.</div>}
            </div>
          </div>

          {/* small footer / legal */}
          <div className="text-xs text-slate-400">Data shown is mock. Connect your billing provider to sync real subscriptions.</div>
        </section>
      </main>

      {/* Floating icons (right side) */}
      <div aria-hidden className="fixed right-6 bottom-6 flex flex-col gap-3 z-50">
        <FloatingIcon onClick={openAdd} label="Add subscription" emoji="＋" />
        <FloatingIcon onClick={() => alert("Support chat TODO") } label="Support" emoji="💬" />
        <FloatingIcon onClick={() => document.querySelector('input[aria-label="Search subscriptions"]')?.focus()} label="Quick search" emoji="🔍" />
      </div>

      {/* Modal for add/edit */}
      {modalOpen && (
        <Modal onClose={() => setModalOpen(false)}>
          <SubscriptionForm
            initial={editing || undefined}
            onCancel={() => setModalOpen(false)}
            onSave={(p) => saveSubscription(p)}
          />
        </Modal>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: Subscription["status"] }) {
  const map: Record<Subscription["status"], { text: string; cls: string }> = {
    active: { text: "Active", cls: "bg-green-50 text-green-700" },
    trial: { text: "Trial", cls: "bg-indigo-50 text-indigo-700" },
    paused: { text: "Paused", cls: "bg-amber-50 text-amber-700" },
    cancelled: { text: "Cancelled", cls: "bg-red-50 text-red-700" },
  };
  const m = map[status];
  return <div className={`px-2 py-1 rounded-full text-sm ${m.cls}`}>{m.text}</div>;
}

function FloatingIcon({ label, onClick, emoji }: { label: string; onClick?: () => void; emoji?: string }) {
  return (
    <motion.button
      onClick={onClick}
      aria-label={label}
      initial={{ scale: 0.9 }}
      whileHover={{ scale: 1.05 }}
      className="w-14 h-14 rounded-full shadow-lg bg-white flex items-center justify-center text-xl"
    >
      <span aria-hidden>{emoji}</span>
    </motion.button>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-2xl z-50">
        {children}
      </motion.div>
    </div>
  );
}

function SubscriptionForm({ initial, onSave, onCancel }: { initial?: Subscription; onSave: (p: Partial<Subscription>) => void; onCancel: () => void }) {
  const [name, setName] = useState(initial?.name || "");
  const [plan, setPlan] = useState(initial?.plan || "Monthly");
  const [price, setPrice] = useState(initial?.price || 0);
  const [status, setStatus] = useState<Subscription["status"]>(initial?.status || "active");
  const [nextBilling, setNextBilling] = useState(initial?.nextBilling || new Date().toISOString().slice(0, 10));

  return (
    <div>
      <h3 className="text-lg font-medium mb-4">{initial ? "Edit subscription" : "Add subscription"}</h3>
      <div className="grid grid-cols-1 gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Service name" className="p-3 rounded-lg border" />
        <input value={plan} onChange={(e) => setPlan(e.target.value)} placeholder="Plan (Monthly/Annual)" className="p-3 rounded-lg border" />
        <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} placeholder="Price" className="p-3 rounded-lg border" />
        <input type="date" value={nextBilling} onChange={(e) => setNextBilling(e.target.value)} className="p-3 rounded-lg border" />
        <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="p-3 rounded-lg border">
          <option value="active">Active</option>
          <option value="trial">Trial</option>
          <option value="paused">Paused</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <div className="flex items-center gap-2 justify-end">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg bg-slate-100">Cancel</button>
          <button
            onClick={() => onSave({ name, plan, price, status, nextBilling })}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
