"use client";

import { useState, useEffect } from "react";
import {
  PortfolioData,
  STORAGE_KEY,
  initialPortfolioData,
  getPortfolioData,
  subscribePortfolio,
} from "./portfolio-data";
import { subscribeFirestorePortfolio } from "./firestore-portfolio";

export function usePortfolioData(): PortfolioData {
  const [data, setData] = useState<PortfolioData>(initialPortfolioData);

  useEffect(() => {
    setData(getPortfolioData());

    const onLocalUpdate = () => setData(getPortfolioData());
    const unsubscribeLocal = subscribePortfolio(onLocalUpdate);
    window.addEventListener("storage", onLocalUpdate);

    const unsubscribeRemote = subscribeFirestorePortfolio(
      (remoteData) => {
        const localCurrent = getPortfolioData();
        const merged: PortfolioData = {
          ...remoteData,
          contactLeads: localCurrent.contactLeads,
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage quota errors
        }
        setData(merged);
      },
      () => {
        // Keep cached/default portfolio data if Firestore is unreachable or unseeded
      }
    );

    return () => {
      unsubscribeLocal();
      unsubscribeRemote();
      window.removeEventListener("storage", onLocalUpdate);
    };
  }, []);

  return data;
}
