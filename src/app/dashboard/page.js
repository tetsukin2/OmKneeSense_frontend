// src/app/dashboard/page.js
"use client";

import { useEffect, useState } from "react";
import Card from "@/components/common/card";
import { api } from "@/lib/backend";

/** ---------------------------
 *  Dashboard page
 *  ---------------------------
 */
export default function Dashboard() {
  const [health, setHealth] = useState("checking...");

  useEffect(() => {
    (async () => {
      try {
        const h = await api("/api/health");
        setHealth(`${h.status} (v${h.version || "0.0.0"})`);
      } catch (e) {
        setHealth(`offline: ${e?.message || "error"}`);
      }
    })();
  }, []);

  return (
    <div className="grid gap-4">
      {/* ROW 1: Hero / Overview (1 column) */}
      <HeroSkeleton />

      {/* ROW 2: Backend health + Quick test (2 columns) */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card title="Backend Health">
          <div className="text-sm">{health}</div>
        </Card>

        <Card title="Quick Test">
          <TextProcessor />
        </Card>
      </div>
    </div>
  );
}

/** ---------------------------
 *  Hero Skeleton with Tabs
 *  ---------------------------
 *  Tabs are now inside the RIGHT column, left-aligned above the text.
 */
function HeroSkeleton() {
  const tabs = [
    { id: "desc", label: "Description" },
    { id: "feat", label: "Features" },
    { id: "how", label: "How it works" },
  ];
  const [active, setActive] = useState("desc");

  return (
    <Card>
      <div className="space-y-3">
        {/* Header (title only) */}
        <h3 className="text-sm font-semibold text-gray-900">Overview</h3>

        {/* Content: two columns inside the hero */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left: big image skeleton (no inner border) */}
          <div className="relative rounded overflow-hidden">
            <div className="aspect-video bg-gray-200 animate-pulse" />
            <div className="p-3 grid grid-cols-4 gap-3">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-16 bg-gray-200 rounded animate-pulse"
                />
              ))}
            </div>
          </div>

          {/* Right: tabs (left-aligned) + ghost text (no inner border) */}
          <div className="rounded p-0">
            {/* Tabs now in this column, aligned left */}
            <div className="flex gap-2 mb-3">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActive(t.id)}
                  className={`h-8 px-3 rounded border text-sm transition
                    ${
                      active === t.id
                        ? "bg-gray-900 text-white border-gray-900"
                        : "bg-white text-gray-900 border-gray-200 hover:bg-gray-100"
                    }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="rounded p-4">
              {active === "desc" && <GhostParagraph lines={6} />}
              {active === "feat" && (
                <div className="space-y-3">
                  <GhostLine w="60%" />
                  <GhostLine w="80%" />
                  <GhostLine w="50%" />
                  <GhostLine w="70%" />
                  <GhostLine w="40%" />
                </div>
              )}
              {active === "how" && (
                <div className="space-y-4">
                  <GhostLine w="40%" />
                  <GhostParagraph lines={4} />
                  <GhostLine w="55%" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

/** ---------------------------
 *  Ghost / Skeleton helpers
 *  ---------------------------
 */

function GhostLine({ w = "100%" }) {
  return (
    <div
      className="h-3 rounded bg-gray-300 animate-pulse"
      style={{ width: typeof w === "number" ? `${w}%` : w }}
    />
  );
}

function GhostParagraph({ lines = 5 }) {
  // Deterministic widths (no hydration mismatch)
  const widths = [88, 92, 84, 96, 90, 86, 94]; // percentages
  return (
    <div className="space-y-3">
      {Array.from({ length: lines }).map((_, i) => (
        <GhostLine key={i} w={widths[i % widths.length]} />
      ))}
    </div>
  );
}

/** ---------------------------
 *  Quick test widget
 *  ---------------------------
 */
function TextProcessor() {
  const [text, setText] = useState("hello world");
  const [out, setOut] = useState("");

  async function run() {
    const data = await api("/api/process-text", {
      method: "POST",
      body: JSON.stringify({ text }),
    });
    setOut(JSON.stringify(data, null, 2));
  }

  return (
    <div className="space-y-3">
      <input
        className="border rounded px-3 py-2 w-full"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button className="px-3 py-2 bg-black text-white rounded" onClick={run}>
        Process
      </button>
      <pre className="text-xs bg-gray-50 p-3 border rounded overflow-auto">
        {out || "No output yet"}
      </pre>
    </div>
  );
}
