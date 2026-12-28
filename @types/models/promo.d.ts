interface Promo {
  code: string;
  /** `null` for a code of a fixed sum, 0 for a free delivery code */
  discount_precent: number | null;
  free_delivery?: boolean;
  expires_at: string;
  id: number;
  name: string;
}

type PromosResponse = ApiResponse<Promo[]>;
type PromoResponse = ApiResponse<Promo>;

interface PromoCodeChecker {
  discount_precent: number | null;
  free_delivery?: boolean;
  promocode?: string;
  saved_price: number;
  total_price: number;
}

type PromoCodeCheckerResponse = ApiResponse<PromoCodeChecker>;
