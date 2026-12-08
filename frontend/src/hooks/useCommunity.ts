import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export const historyQuery = {
  queryKey: ["price-history"] as const,
  queryFn: async () => {
    const page = await base44.entities.PriceHistory.list({ sort: "period", limit: 500 });
    return page.items;
  },
};

export const reportsQuery = {
  queryKey: ["community-reports"] as const,
  queryFn: async () => {
    const page = await base44.entities.CommunityReport.list({ sort: "-created_date", limit: 100 });
    return page.items;
  },
};

export const myAlertsQuery = (userId: string) => ({
  queryKey: ["price-alerts", userId] as const,
  enabled: Boolean(userId),
  queryFn: async () => {
    const page = await base44.entities.PriceAlert.filter(
      { created_by_id: userId },
      { sort: "-created_date", limit: 100 },
    );
    return page.items;
  },
});

export function usePriceHistory() {
  return useQuery(historyQuery);
}

export function useReports() {
  return useQuery(reportsQuery);
}
