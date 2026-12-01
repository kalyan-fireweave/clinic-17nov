"use client";

import { fw } from "@fireweaveai/web-sdk/start";
import { useEffect, useRef, useState } from "react";
import { publishMetric } from "../lib/publish-metric";

const metrics = {
  increment(name: string) {
    void publishMetric(name, 1, "counter", "next-waiting");
  },
  record(name: string, value: number) {
    void publishMetric(name, value, "gauge", "next-waiting");
  },
};

export function useNextWaiting(): boolean {
  const [on, setOn] = useState(false);
  const reached = useRef(false);
  useEffect(() => {
    const read = () => {
      // @fireweave-controlpoint next-waiting
      const next = fw.controlPoints.getBooleanValue("next-waiting", false);
      setOn(next);
      if (!next || reached.current) return;
      reached.current = true;
      metrics.increment("clinic_next_waiting_reached_total");
      metrics.record("clinic_next_waiting_unhealthy", 0);
    };
    read();
    return fw.subscribe(read);
  }, []);
  return on;
}

export function reportNextWaitingError() {
  metrics.increment("clinic_next_waiting_error_total");
  metrics.record("clinic_next_waiting_unhealthy", 1);
}
