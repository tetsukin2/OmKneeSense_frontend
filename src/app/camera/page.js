"use client";

import { useEffect, useRef, useState } from "react";
import { getBackendUrl } from "@/lib/backend";
import Card from "@/components/common/card";
import Button from "@/components/common/button";
import Spinner from "@/components/common/spinner";
import {
  listCameras,
  selectCamera,
  switchFeature as switchFeatureApi,
} from "@/services/api";

const FEATURES = [
  "ObjectRecognition",
  "SizeEstimation",
  "SurfaceImaging",
  "ThermalSensing",
  "VibrationMeasurement",
];

export default function CameraPage() {
  const rawRef = useRef(null);
  const procRef = useRef(null);

  const [baseUrl, setBaseUrl] = useState("");

  const [statusRaw, setStatusRaw] = useState("disconnected");
  const [statusProc, setStatusProc] = useState("disconnected");

  const [hasRawFrame, setHasRawFrame] = useState(false);
  const [hasProcFrame, setHasProcFrame] = useState(false);

  const [activeFeature, setActiveFeature] = useState(FEATURES[0]);
  const [switching, setSwitching] = useState(false);

  const [cams, setCams] = useState([]);
  const [selectedCam, setSelectedCam] = useState(null);

  // Make WS reconnect cleanly when camera or feature changes
  const [wsKey, setWsKey] = useState(0);

  // Only connect sockets after a camera is actually running
  const [ready, setReady] = useState(false);

  function connectWs(url, onStatus, onFrame, onFirstFrameFlag) {
    let alive = true;
    let ws;

    const open = () => {
      ws = new WebSocket(url);

      ws.onopen = () => {
        onStatus("connected");
        onFirstFrameFlag(false); // reset spinner until first frame arrives
      };

      ws.onclose = () => {
        onStatus("disconnected");
        onFirstFrameFlag(false);
        if (alive) setTimeout(open, 600); // retry
      };

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg?.type === "frame") {
            onFrame(msg.data);
            onFirstFrameFlag(true);
          }
        } catch {
          // ignore malformed dev frames
        }
      };
    };

    open();

    return () => {
      alive = false;
      try {
        ws && ws.close();
      } catch {}
    };
  }

  // Boot: discover backend, list cameras, auto-start first camera
  useEffect(() => {
    (async () => {
      const base = await getBackendUrl();
      setBaseUrl(base);

      try {
        const list = await listCameras(base);
        setCams(list);

        if (list.length) {
          const idx = list[0].index;
          setSelectedCam(idx);
          // Start the default camera BEFORE opening sockets
          await selectCamera(base, idx);
          setReady(true);
          setWsKey((k) => k + 1); // force initial WS open
        }
      } catch (e) {
        console.error("Camera init failed:", e);
      }
    })();
  }, []);

  // Open/maintain both sockets when "ready" (camera is running)
  useEffect(() => {
    if (!baseUrl || !ready) return;

    const cleanupRaw = connectWs(
      baseUrl.replace("http", "ws") + "/ws/stream",
      setStatusRaw,
      (b64) => {
        if (rawRef.current)
          rawRef.current.src = "data:image/jpeg;base64," + b64;
      },
      setHasRawFrame
    );

    const cleanupProc = connectWs(
      baseUrl.replace("http", "ws") + "/ws/processed",
      setStatusProc,
      (b64) => {
        if (procRef.current)
          procRef.current.src = "data:image/jpeg;base64," + b64;
      },
      setHasProcFrame
    );

    return () => {
      cleanupRaw();
      cleanupProc();
    };
  }, [baseUrl, ready, wsKey]);

  async function onSelectCam() {
    if (!baseUrl || selectedCam == null) return;
    try {
      await selectCamera(baseUrl, selectedCam);
      // reset first-frame flags so spinners appear briefly on switch
      setHasRawFrame(false);
      setHasProcFrame(false);
      setReady(true);
      setWsKey((k) => k + 1);
    } catch (e) {
      console.error("Select camera failed:", e);
    }
  }

  async function onRefreshCams() {
    if (!baseUrl) return;
    try {
      const list = await listCameras(baseUrl);
      setCams(list);
      if (list.length && selectedCam == null) setSelectedCam(list[0].index);
    } catch (e) {
      console.error("Refresh cameras failed:", e);
    }
  }

  async function onSwitchFeature(name) {
    if (!baseUrl) return;
    setSwitching(true);
    try {
      await switchFeatureApi(baseUrl, name);
      setActiveFeature(name);
      setHasProcFrame(false); // show spinner until first processed frame of new feature
      // optionally bump wsKey if your backend only emits on new connections per feature
      // setWsKey(k => k + 1);
    } catch (e) {
      console.error("Failed to switch feature:", e);
    } finally {
      setSwitching(false);
    }
  }

  return (
    <div className="grid gap-4">
      {/* Camera selector row */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-600">Camera</span>

        <select
          className="border rounded px-2 py-1 text-sm"
          value={selectedCam ?? ""}
          onChange={(e) => setSelectedCam(Number(e.target.value))}
        >
          {cams.map((c) => (
            <option key={c.index} value={c.index}>
              {c.label}
            </option>
          ))}
        </select>

        <Button size="sm" onClick={onSelectCam}>
          Select
        </Button>
        <Button size="sm" variant="secondary" onClick={onRefreshCams}>
          Refresh
        </Button>
      </div>

      {/* Views */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card title={`Raw (${statusRaw})`}>
          <div className="relative w-full rounded border aspect-video bg-black/5 overflow-hidden">
            {!hasRawFrame && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-gray-500">
                <Spinner size={22} />
                <span>Connecting…</span>
              </div>
            )}
            <img
              ref={rawRef}
              alt="raw stream"
              className="absolute inset-0 h-full w-full object-contain"
            />
          </div>
        </Card>

        <Card title={`Processed • ${activeFeature} (${statusProc})`}>
          <div className="relative w-full rounded border aspect-video bg-black/5 overflow-hidden">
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
        </Card>
      </div>

      {/* Features */}
      <Card title="Features">
        <div className="flex flex-wrap gap-3">
          {FEATURES.map((f) => {
            const active = f === activeFeature;
            return (
              <Button
                key={f}
                onClick={() => onSwitchFeature(f)}
                disabled={switching}
                bg={active ? "bg-gray-900" : "bg-white"}
                text={active ? "text-white" : "text-gray-900"}
                hover={active ? "hover:bg-gray-800" : "hover:bg-gray-100"}
                className={`border ${
                  active ? "border-gray-900" : "border-gray-200"
                }`}
              >
                {f}
              </Button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
