/** Project estimates (BLD-788). Money comes as strings with 2 decimals, the numbers are counted by the server. */
type EstimateStatus = 'active' | 'archived' | 'completed';

interface EstimateSums {
  diff: string;
  expected: string;
  leftover: string;
  need: string;
  plan: string;
  purchased: string;
  used: string;
}

interface EstimateTotals extends EstimateSums {
  items_count: number;
  purchased_percent: number;
  unavailable_count: number;
}

interface Estimate {
  id: number;
  name: string;
  project_id: number;
  status: EstimateStatus;
  totals: EstimateTotals;
}

interface ProjectEstimates {
  estimates: Estimate[];
  totals: EstimateTotals & {
    delivery: string;
    total_purchased: string;
    without_estimate: string;
    without_estimate_count: number;
  };
}

interface EstimateItem {
  available: boolean;
  bought: number;
  comment: string;
  current_price: string | null;
  in_plan: boolean;
  need: number;
  on_site: number;
  plan: number;
  plan_price: string | null;
  price_changed: boolean;
  product: { id: number; image: string | null; name: string; slug?: string; unit: string };
  sums: EstimateSums;
  unavailable_reason: 'inactive' | 'no_price' | 'out_of_stock' | null;
  used: number;
}

interface EstimateDetail extends Estimate {
  items: EstimateItem[];
}

interface EstimateUsage {
  canceled_at: string | null;
  created_at: string;
  id: number;
  mode: 'finished' | 'partial';
  product: { id: number; name: string };
  quantity: number;
}

interface EstimateItemsBody {
  estimate_id?: number;
  from_cart?: true;
  items?: { comment?: string; product_id: number; quantity: number }[];
}

interface EstimateChange {
  item: EstimateItem | null;
  totals: EstimateTotals;
  usage?: EstimateUsage | null;
}

interface EstimateToCart {
  added: { name: string; partial: boolean; product_id: number; quantity: number }[];
  skipped: { name: string; product_id: number; reason: string }[];
}
