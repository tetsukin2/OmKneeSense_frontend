"use client";

import { useEffect, useRef, useState } from "react";
import Card from "@/components/common/card";
import Button from "@/components/common/button";
import Spinner from "@/components/common/spinner";
import { getBackendUrl } from "@/lib/backend";
import { switchFeature as switchFeatureApi } from "@/services/api";
import AnalyticsPanel from "@/components/jobs/analytics-panel";

const FEATURES = [
  "ObjectRecognition",
  "SizeEstimation",
  "SurfaceImaging",
  "ThermalSensing",
  "VibrationMeasurement",
];

export default function Jobs() {
  const procRef = useRef(null);

  const framesRef = useRef(0);

  const [statusProc, setStatusProc] = useState("disconnected");
  const [baseUrl, setBaseUrl] = useState("");
  const [activeFeature, setActiveFeature] = useState(FEATURES[0]);
  const [switching, setSwitching] = useState(false);
  const [hasProcFrame, setHasProcFrame] = useState(false);
  const [fps, setFps] = useState(0);

  // client-side FPS (reads + resets the shared ref every second)
  useEffect(() => {
    const id = setInterval(() => {
      setFps(framesRef.current);
      framesRef.current = 0; // reset for the next second
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // processed socket
  useEffect(() => {
    (async () => {
      const base = await getBackendUrl();
      setBaseUrl(base);

      let alive = true;
      let ws;
      const url = base.replace("http", "ws") + "/ws/processed";

      const open = () => {
        ws = new WebSocket(url);
        ws.onopen = () => {
          setStatusProc("connected");
          setHasProcFrame(false);
        };
        ws.onclose = () => {
          setStatusProc("disconnected");
          setHasProcFrame(false);
          if (alive) setTimeout(open, 700);
        };
        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(ev.data);
            if (msg?.type === "frame") {
              if (procRef.current) {
                procRef.current.src = "data:image/jpeg;base64," + msg.data;
                setHasProcFrame(true);
              }
              // ⬇️ increment the shared counter
              framesRef.current += 1;
            }
          } catch {}
        };
      };

      open();

      return () => {
        alive = false;
        try {
          ws && ws.close();
        } catch {}
      };
    })();
  }, []);

  async function switchFeature(name) {
    if (!baseUrl) return;
    setSwitching(true);
    try {
      await switchFeatureApi(baseUrl, name);
      setActiveFeature(name);
      setHasProcFrame(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSwitching(false);
    }
  }

  return (
    <div className="grid grid-rows-[auto_1fr] gap-4 overflow-x-hidden">
      {/* ROW 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
        {/* Col 1 — processed stream */}
        <Card>
          {/* IMPORTANT: our own flex wrapper so children can use flex-1 */}
          <div className="h-[520px] flex flex-col">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">
                Processed •{" "}
                <span className="font-semibold">{activeFeature}</span>{" "}
                <span className="text-gray-500">({statusProc})</span>
              </div>
              <div className="hidden xl:block text-xs text-gray-400">
                FPS: {fps}
              </div>
            </div>

            <div className="mt-2 flex flex-wrap gap-2">
              {FEATURES.map((f) => {
                const active = f === activeFeature;
                return (
                  <Button
                    key={f}
                    size="sm"
                    onClick={() => switchFeature(f)}
                    disabled={switching}
                    bg={active ? "bg-gray-900" : "bg-white"}
                    text={active ? "text-white" : "text-gray-900"}
                    hover={active ? "hover:bg-gray-800" : "hover:bg-gray-100"}
                    className={`h-8 px-3 py-1 border ${
                      active ? "border-gray-900" : "border-gray-200"
                    }`}
                  >
                    {f}
                  </Button>
                );
              })}
            </div>

            {/* stream area */}
            <div className="mt-3 flex-1 min-h-[320px] relative border rounded bg-black/5 overflow-hidden">
              {!hasProcFrame && (
                <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-gray-500">
                  <Spinner size={22} />
                  <span>Starting pipeline…</span>
                </div>
              )}
              <img
                ref={procRef}
                alt="processed stream"
                className="absolute inset-0 h-full w-full object-contain"
              />
            </div>
          </div>
        </Card>

        {/* Col 2 — analytics */}
        <AnalyticsPanel fps={fps} />
      </div>

      {/* ROW 2 — job queue */}
      <Card title="Job Queue (mock)">
        <div className="space-y-3">
          <JobRow id="Job #A12F" status="running" eta="00:12" />
          <JobRow id="Job #A12E" status="queued" />
          <JobRow id="Job #A12D" status="done" took="00:47" />
        </div>
      </Card>
    </div>
  );
}

function JobRow({ id, status, eta, took }) {
  const pill = {
    running: "bg-amber-100 text-amber-800",
    queued: "bg-sky-100 text-sky-800",
    done: "bg-emerald-100 text-emerald-800",
  }[status];

  return (
    <div className="flex items-center justify-between rounded border px-3 py-2">
      <div className="text-sm font-medium">{id}</div>
      <div className="flex items-center gap-3 text-sm">
        <span className={`px-2 py-0.5 rounded ${pill}`}>{status}</span>
        {eta && <span className="text-gray-500">ETA {eta}</span>}
        {took && <span className="text-gray-500">Took {took}</span>}
        <Button size="sm" variant="secondary">
          Details
        </Button>
      </div>
    </div>
  );
}
