"use client";

import { useEffect, useRef } from "react";
import { publishMetric } from "../lib/publish-metric";
import { isValidTabCount, stripTabCount, tabTitle } from "../lib/tab-count";

export function reportTabCountError() {
  void publishMetric("clinic_tab_count_error_total", 1, "counter", "tab-count");
  void publishMetric("clinic_tab_count_unhealthy", 1, "gauge", "tab-count");
}

export function useTabCount(count: number): void {
  const reached = useRef(false);

  useEffect(() => {
    if (!isValidTabCount(count)) {
      reportTabCountError();
      return;
    }
    const base = stripTabCount(document.title);
    document.title = tabTitle(base, count);
    if (!reached.current) {
      reached.current = true;
      void publishMetric("clinic_tab_count_reached_total", 1, "counter", "tab-count");
      void publishMetric("clinic_tab_count_unhealthy", 0, "gauge", "tab-count");
    }
    return () => {
      document.title = base;
    };
  }, [count]);
}
