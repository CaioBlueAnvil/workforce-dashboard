"use client";

import React, { useEffect, useState } from "react";
import { Users, TrendingUp, Clock, AlertTriangle, MapPin, Phone } from "lucide-react";

type Personnel = {
  id: number | string;
  name: string;
  initials: string;
  location?: string;
  expectedLocation?: string;
  status?: string;
  clockedIn?: boolean;
  clockedInTime?: string;
  shiftStart?: string;
  apprenticeLevel?: string | null;
  phoneNumber?: string | null;
};

type DashboardData = {
  totalTradespeople: number;
  clockedIn: number;
  notClockedIn?: number;
  shiftNotStarted: number;
  attendanceRate: number;
  personnel: Personnel[];
  missingPersonnel: Personnel[];
  shiftNotStartedPersonnel?: Personnel[];
  lastUpdated?: string;
};

const StatCard = ({
  value,
  label,
  icon: Icon,
  accent,
}: {
  value: React.ReactNode;
  label: string;
  icon: any;
  accent?: "green" | "orange" | "none";
}) => {
  const accentCls =
    accent === "green"
      ? "text-green-500"
      : accent === "orange"
      ? "text-orange-500"
      : "text-gray-500";

  return (
    <div className="bg-zinc-900 rounded-2xl px-5 py-4 border border-zinc-800">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-4xl font-bold leading-none">{value}</div>
          <div className="text-gray-400 text-sm mt-2">{label}</div>
        </div>
        <Icon className={accentCls} size={22} />
      </div>
    </div>
  );
};

function PersonTile({
  person,
  tone,
  mode,
}: {
  person: Personnel;
  tone: "green" | "orange";
  mode: "clocked" | "missing";
}) {
  const avatar =
    tone === "green"
      ? "bg-green-500 text-black"
      : "bg-orange-500 text-black";

  const site = person.location || person.expectedLocation || "—";

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3">
      <div className="flex items-start gap-3">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs ${avatar} flex-shrink-0`}>
          {person.initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="font-semibold text-[15px] leading-tight truncate">
            {person.name}
          </div>

          <div className="mt-1 text-gray-400 text-xs flex items-center gap-1">
            <MapPin size={12} className="opacity-80 flex-shrink-0" />
            <span className="truncate">{site}</span>
          </div>

          <div className="mt-2 flex items-center gap-2 text-[11px] text-gray-500">
            {mode === "clocked" ? (
              <>
                <Clock size={11} />
                <span className="truncate">In: {person.clockedInTime || "—"}</span>
              </>
            ) : (
              <>
                <Clock size={11} />
                <span className="truncate">Start: {person.shiftStart || "—"}</span>
              </>
            )}

            {person.apprenticeLevel ? (
              <span className="ml-auto px-2 py-0.5 bg-zinc-800 rounded-full text-gray-200">
                {person.apprenticeLevel}
              </span>
            ) : null}
          </div>

          {/* For Missing only: show phone if present (helps calling fast) */}
          {mode === "missing" && person.phoneNumber ? (
            <div className="mt-2 text-[11px] text-gray-300 flex items-center gap-1">
              <Phone size={11} className="opacity-80" />
              <span className="truncate">{person.phoneNumber}</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function WorkforceDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        setError(null);
        const res = await fetch("/api/workforce", { cache: "no-store" });
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(`API error ${res.status}: ${txt.slice(0, 200)}`);
        }

        const raw = await res.json();
        const result: DashboardData = Array.isArray(raw) ? raw[0] : raw;

        if (!mounted) return;
        setData(result);
        setLastUpdate(new Date());
        setLoading(false);
      } catch (e: any) {
        if (!mounted) return;
        setError(e?.message ?? "Failed to load dashboard");
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30_000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <div className="h-screen bg-black text-white flex items-center justify-center overflow-hidden">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen bg-black text-white flex items-center justify-center p-6 overflow-hidden">
        <div className="max-w-xl w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="text-orange-500" size={18} />
            <h1 className="text-lg font-semibold">Dashboard unavailable</h1>
          </div>
          <p className="text-gray-400 text-sm mb-4">{error}</p>
          <button
            className="px-4 py-2 rounded-xl bg-white text-black font-semibold"
            onClick={() => location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const shiftList = data.shiftNotStartedPersonnel ?? [];
  const shiftCount = shiftList.length > 0 ? shiftList.length : data.shiftNotStarted ?? 0;
  const hasShiftNotStarted = shiftCount > 0;

  return (
    <div className="h-screen overflow-hidden bg-black text-white p-6">
      <div className="w-full h-full flex flex-col min-h-0">
        {/* Compact header */}
        <div className="flex items-end justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold leading-none">Workforce Dashboard</h1>
            <p className="text-gray-400 text-xs mt-2">
              Real-time tracking • Last updated: {lastUpdate?.toLocaleTimeString() || "Never"}
            </p>
          </div>
        </div>

        {/* Smaller stats row */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          <StatCard value={data.totalTradespeople} label="Total" icon={Users} />
          <StatCard value={data.clockedIn} label="Clocked In" icon={Users} accent="green" />
          <StatCard value={data.missingPersonnel?.length ?? 0} label="Missing" icon={AlertTriangle} accent="orange" />
          <StatCard value={`${data.attendanceRate}%`} label="Attendance" icon={TrendingUp} />
        </div>

        {/* Ultra-thin shift-not-started strip (chips) */}
        {hasShiftNotStarted && (
          <div className="mb-4 bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-gray-200">
                <Clock size={16} className="opacity-90" />
                <span className="font-semibold">Shift not started</span>
                <span className="px-2 py-0.5 text-xs rounded-full bg-zinc-800 text-gray-200">
                  {shiftCount}
                </span>
              </div>

              <div className="flex-1 min-w-0 flex flex-wrap gap-2">
                {shiftList.map((p) => (
                  <span
                    key={p.id}
                    className="px-3 py-1 rounded-full bg-zinc-800 text-gray-200 text-xs flex items-center gap-2"
                  >
                    <span className="font-bold">{p.initials}</span>
                    <span className="max-w-[220px] truncate">{p.name}</span>
                    {p.shiftStart ? <span className="text-gray-400">• {p.shiftStart}</span> : null}
                  </span>
                ))}
              </div>

              <div className="text-xs text-gray-500">Needs follow-up</div>
            </div>
          </div>
        )}

        {/* Main panels (3 columns inside each panel) */}
        <div className="grid grid-cols-2 gap-4 flex-1 min-h-0">
          {/* Clocked In */}
          <div className="bg-black/40 rounded-2xl p-5 border border-zinc-800 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Users className="text-green-500" size={18} />
                <h2 className="text-lg font-semibold">Clocked In</h2>
              </div>
              <span className="px-3 py-1 bg-green-500/20 text-green-500 rounded-full text-xs font-medium">
                Active
              </span>
            </div>
            <p className="text-gray-400 text-xs mb-3">{data.personnel.length} personnel on site</p>

            <div className="min-h-0 overflow-hidden">
              <div className="grid grid-cols-3 gap-3">
                {data.personnel.map((p) => (
                  <PersonTile key={p.id} person={p} tone="green" mode="clocked" />
                ))}
              </div>
            </div>
          </div>

          {/* Missing */}
          <div className="bg-black/40 rounded-2xl p-5 border border-zinc-800 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="text-orange-500" size={18} />
                <h2 className="text-lg font-semibold">Missing Personnel</h2>
              </div>
              <span className="px-3 py-1 bg-orange-500/20 text-orange-500 rounded-full text-xs font-medium">
                Alert
              </span>
            </div>
            <p className="text-gray-400 text-xs mb-3">
              {data.missingPersonnel.length} not clocked in
            </p>

            <div className="min-h-0 overflow-hidden">
              <div className="grid grid-cols-3 gap-3">
                {data.missingPersonnel.map((p) => (
                  <PersonTile key={p.id} person={p} tone="orange" mode="missing" />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* NOTE: No scrolling anywhere on purpose (TV mode). */}
      </div>
    </div>
  );
}
