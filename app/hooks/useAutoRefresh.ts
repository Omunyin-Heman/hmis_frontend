"use client";

import { useEffect } from "react";

export default function useAutoRefresh(
  callback: () => void,
  seconds = 30
) {
  useEffect(() => {
    const interval = setInterval(() => {
      callback();
    }, seconds * 1000);

    return () => clearInterval(interval);
  }, [callback, seconds]);
}