"use client";

import { useState, useEffect } from "react";
import {
  PortfolioData,
  initialPortfolioData,
  getPortfolioData,
  subscribePortfolio,
} from "./portfolio-data";

export function usePortfolioData(): PortfolioData {
  const [data, setData] = useState<PortfolioData>(initialPortfolioData);

  useEffect(() => {
    setData(getPortfolioData());
    const onUpdate = () => setData(getPortfolioData());
    const unsubscribe = subscribePortfolio(onUpdate);
    window.addEventListener("storage", onUpdate);
    return () => {
      unsubscribe();
      window.removeEventListener("storage", onUpdate);
    };
  }, []);

  return data;
}
