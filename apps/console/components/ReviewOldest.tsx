"use client";

import { useEffect, useRef } from "react";
import { publishMetric } from "../lib/publish-metric";

export function useReviewOldest(): boolean {
  const reached = useRef(false);
  useEffect(() => {
    if (reached.current) return;
    reached.current = true;
    void publishMetric("clinic_review_oldest_reached_total", 1, "counter", "review-oldest");
    void publishMetric("clinic_review_oldest_unhealthy", 0, "gauge", "review-oldest");
  }, []);
  return true;
}

export function reportReviewOldestError() {
  void publishMetric("clinic_review_oldest_error_total", 1, "counter", "review-oldest");
  void publishMetric("clinic_review_oldest_unhealthy", 1, "gauge", "review-oldest");
}
