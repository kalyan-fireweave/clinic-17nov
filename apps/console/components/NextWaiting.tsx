"use client";

import { useEffect, useRef } from "react";
import { publishMetric } from "../lib/publish-metric";

export function useNextWaiting(): boolean {
  const reached = useRef(false);
  useEffect(() => {
    if (reached.current) return;
    reached.current = true;
    void publishMetric("clinic_next_waiting_reached_total", 1, "counter", "next-waiting");
    void publishMetric("clinic_next_waiting_unhealthy", 0, "gauge", "next-waiting");
  }, []);
  return true;
}

export function reportNextWaitingError() {
  void publishMetric("clinic_next_waiting_error_total", 1, "counter", "next-waiting");
  void publishMetric("clinic_next_waiting_unhealthy", 1, "gauge", "next-waiting");
}
