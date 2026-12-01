"use client";

import { fw } from "@fireweaveai/web-sdk/start";
import { useEffect, useRef, useState } from "react";
import { publishMetric } from "../lib/publish-metric";

const metrics = {
  increment(name: string) {
    void publishMetric(name, 1, "counter", "conf-hint");
  },
  record(name: string, value: number) {
    void publishMetric(name, value, "gauge", "conf-hint");
  },
};

export function useConfHint(): boolean {
  const [on, setOn] = useState(false);
  const reached = useRef(false);
  useEffect(() => {
    const read = () => {
      // @fireweave-controlpoint conf-hint
      const next = fw.controlPoints.getBooleanValue("conf-hint", false);
      setOn(next);
      if (!next || reached.current) return;
      reached.current = true;
      metrics.increment("clinic_conf_hint_reached_total");
      metrics.record("clinic_conf_hint_unhealthy", 0);
    };
    read();
    return fw.subscribe(read);
  }, []);
  return on;
}

export function reportConfHintError() {
  metrics.increment("clinic_conf_hint_error_total");
  metrics.record("clinic_conf_hint_unhealthy", 1);
}
