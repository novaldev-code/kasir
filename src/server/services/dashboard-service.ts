import { unstable_cache } from "next/cache";

import { CACHE_TAGS } from "@/server/lib/cache";
import {
  countLowStock,
  listLatestProducts,
} from "@/server/repositories/products-repository";
import {
  getDashboardSummaryByDateRange,
  getDailySales,
  listTopProducts,
} from "@/server/repositories/transactions-repository";

function startOfDay(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

const getCachedDashboardData = unstable_cache(
  async () => {
    const todayStart = startOfDay(new Date());
    const tomorrowStart = addDays(todayStart, 1);

    const [summary, chart, lowStockCount, latestProducts, topProducts] =
      await Promise.all([
        getDashboardSummaryByDateRange(todayStart, tomorrowStart),
        getDailySales(7),
        countLowStock(),
        listLatestProducts(),
        listTopProducts(),
      ]);

    return {
      summary,
      chart,
      lowStockCount,
      latestProducts,
      topProducts,
    };
  },
  ["dashboard-data"],
  {
    revalidate: 60,
    tags: [CACHE_TAGS.dashboard, CACHE_TAGS.products, CACHE_TAGS.transactions],
  },
);

export async function getDashboardData() {
  return getCachedDashboardData();
}
