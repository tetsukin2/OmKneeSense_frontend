"use client";

import Card from "@/components/common/card";
import { useMemo, useState } from "react";

export default function AnalyticsPanel({ fps = 0 }) {
  const [tab, setTab] = useState("util");

  return (
    <Card>
      {/* our own flex wrapper so the body can expand */}
      <div className="h-[520px] flex flex-col">
        {/* header */}
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">Analytics</div>
          <div className="flex gap-2">
            <Tab onClick={() => setTab("thr")} active={tab === "thr"}>
              Throughput
            </Tab>
            <Tab onClick={() => setTab("lat")} active={tab === "lat"}>
              Latency
            </Tab>
            <Tab onClick={() => setTab("util")} active={tab === "util"}>
              Utilization
            </Tab>
          </div>
        </div>

        {/* content: fill & center */}
        <div className="flex-1 grid place-items-center overflow-hidden">
          <div className="w-full h-full flex items-center justify-center">
            {tab === "thr" && <ThroughputSkeleton />}
            {tab === "lat" && <LatencySkeleton />}
            {tab === "util" && <UtilizationGrid fps={fps} />}
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-2">
          Charts are mock for now; FPS is live from the processed stream.
        </p>
      </div>
    </Card>
  );
}

function Tab({ active, children, ...rest }) {
  return (
    <button
      className={`h-8 px-3 rounded border text-sm ${
        active
          ? "bg-gray-900 text-white border-gray-900"
          : "bg-white text-gray-900 border-gray-200 hover:bg-gray-100"
      }`}
      {...rest}
    >
      {children}
    </button>
  );
}

function Bar({ h = 60 }) {
  return (
    <div
      className="w-full rounded"
      style={{ height: h, background: "rgba(0,0,0,0.08)" }}
    />
  );
}

function ThroughputSkeleton() {
  // keep your heights, but layout with grid so it always fits
  const bars = useMemo(
    () => [40, 72, 50, 100, 68, 84, 52, 92, 60, 110, 76, 96],
    []
  );

  return (
    <div className="w-full px-2">
      {/* 12 equal columns that auto-resize to the container, no horizontal overflow */}
      <div className="h-[300px] grid grid-cols-12 items-end gap-3">
        {bars.map((h, i) => (
          <Bar key={i} h={h + 80} />
        ))}
      </div>
    </div>
  );
}

function LatencySkeleton() {
  return (
    <div className="w-full flex flex-col gap-6">
      <svg viewBox="0 0 600 160" className="w-full h-40">
        <polyline
          fill="none"
          stroke="rgba(0,0,0,0.2)"
          strokeWidth="3"
          points="10,140 90,110 150,120 220,95 300,110 360,90 420,110 490,80 560,100"
        />
      </svg>
      <div className="grid grid-cols-3 gap-4">
        <Stat title="P50" value="42 ms" />
        <Stat title="P90" value="88 ms" />
        <Stat title="P99" value="131 ms" />
      </div>
    </div>
  );
}

function Stat({ title, value }) {
  return (
    <div className="rounded border p-4">
      <div className="text-xs text-gray-500">{title}</div>
      <div className="text-xl font-semibold mt-1">{value}</div>
    </div>
  );
}

function Meter({ label, percent }) {
  return (
    <div className="rounded border p-4">
      <div className="text-sm font-medium">{label}</div>
      <div className="mt-2 h-2 rounded bg-gray-100">
        <div
          className="h-2 rounded"
          style={{
            width: `${percent}%`,
            background:
              "linear-gradient(90deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.15) 100%)",
          }}
        />
      </div>
      <div className="mt-2 text-sm font-semibold">{percent}%</div>
    </div>
  );
}

function UtilizationGrid({ fps }) {
  return (
    <div className="w-full grid grid-cols-4 gap-4">
      <Meter label="CPU" percent={45} />
      <Meter label="GPU" percent={68} />
      <Meter label="Memory" percent={51} />
      <div className="rounded border p-4">
        <div className="text-sm font-medium">FPS (processed)</div>
        <div className="mt-3 text-3xl font-semibold">{fps}</div>
        <div className="text-xs text-gray-500 mt-2">
          Measured client-side from processed stream
        </div>
      </div>
    </div>
  );
}
