"use client";

import { fw } from "@fireweaveai/web-sdk/start";
import { useEffect, useRef, useState } from "react";
import { publishMetric } from "../lib/publish-metric";

const metrics = {
  increment(name: string) {
    void publishMetric(name, 1, "counter", "review-oldest");
  },
  record(name: string, value: number) {
    void publishMetric(name, value, "gauge", "review-oldest");
  },
};

export function useReviewOldest(): boolean {
  const [on, setOn] = useState(false);
  const reached = useRef(false);
  useEffect(() => {
    const read = () => {
      // @fireweave-controlpoint review-oldest
      const next = fw.controlPoints.getBooleanValue("review-oldest", false);
      setOn(next);
      if (!next || reached.current) return;
      reached.current = true;
      metrics.increment("clinic_review_oldest_reached_total");
      metrics.record("clinic_review_oldest_unhealthy", 0);
    };
    read();
    return fw.subscribe(read);
  }, []);
  return on;
}

export function reportReviewOldestError() {
  metrics.increment("clinic_review_oldest_error_total");
  metrics.record("clinic_review_oldest_unhealthy", 1);
}
