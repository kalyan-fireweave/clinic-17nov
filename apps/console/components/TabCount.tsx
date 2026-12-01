"use client";

import { fw } from "@fireweaveai/web-sdk/start";
import { useEffect, useRef, useState } from "react";
import { publishMetric } from "../lib/publish-metric";
import { isValidTabCount, stripTabCount, tabTitle } from "../lib/tab-count";

const metrics = {
  increment(name: string) {
    void publishMetric(name, 1, "counter", "tab-count");
  },
  record(name: string, value: number) {
    void publishMetric(name, value, "gauge", "tab-count");
  },
};

export function reportTabCountError() {
  metrics.increment("clinic_tab_count_error_total");
  metrics.record("clinic_tab_count_unhealthy", 1);
}

export function useTabCount(count: number): boolean {
  const [on, setOn] = useState(false);
  const reached = useRef(false);

  useEffect(() => {
    const read = () => {
      // @fireweave-controlpoint tab-count
      const next = fw.controlPoints.getBooleanValue("tab-count", false);
      setOn(next);
    };
    read();
    return fw.subscribe(read);
  }, []);

  useEffect(() => {
    if (!on) return;
    if (!isValidTabCount(count)) {
      reportTabCountError();
      return;
    }
    const base = stripTabCount(document.title);
    document.title = tabTitle(base, count);
    if (!reached.current) {
      reached.current = true;
      metrics.increment("clinic_tab_count_reached_total");
      metrics.record("clinic_tab_count_unhealthy", 0);
    }
    return () => {
      document.title = base;
    };
  }, [on, count]);

  return on;
}
