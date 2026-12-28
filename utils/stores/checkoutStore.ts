import { create } from 'zustand';

import type { CheckoutPaymentMethod } from '@/utils/constants/checkoutPaymentMethods';

import { DELIVERY_TYPE } from '@/utils/constants';
import { DEFAULT_CHECKOUT_PAYMENT_METHOD } from '@/utils/constants/checkoutPaymentMethods';

interface CheckoutStore {
  deliveryPrice: string | null;
  deliveryType: DeliveryType;
  /** the applied promo code makes the delivery free */
  freeByPromo: boolean;
  setFreeByPromo: (freeByPromo: boolean) => void;
  // Tanlangan to'lov usuli: faqat atmos (BLD-549)
  paymentMethod: CheckoutPaymentMethod;
  // Profilda ism bo'lmasa — checkout'da kiritiladigan qabul qiluvchi ismi
  recipientName: string;
  recipientNameError: boolean;
  /** the project of the order: `undefined` = not chosen (the project context decides), `null` = none */
  projectId?: number | null;
  setProjectId: (projectId: number | null) => void;
  estimateId: number | null;
  setEstimateId: (estimateId: number | null) => void;
  reset: () => void;
  setStoreId: (storeId: number | null) => void;
  setDeliveryPrice: (deliveryPrice: string | null) => void;
  setDeliveryType: (deliveryType: DeliveryType) => void;
  setPaymentMethod: (paymentMethod: CheckoutPaymentMethod) => void;
  setRecipientName: (recipientName: string) => void;
  setRecipientNameError: (recipientNameError: boolean) => void;
  /** the shop where the order is picked up (BLD-315) */
  storeId: number | null;
}

const initialState = {
  storeId: null,
  deliveryType: DELIVERY_TYPE.Delivery as DeliveryType,
  deliveryPrice: null,
  freeByPromo: false,
  paymentMethod: DEFAULT_CHECKOUT_PAYMENT_METHOD,
  recipientName: '',
  recipientNameError: false,
  projectId: undefined,
  estimateId: null
};

export const useCheckoutStore = create<CheckoutStore>()((set) => ({
  ...initialState,
  setStoreId: (storeId) => set({ storeId }),
  setFreeByPromo: (freeByPromo) => set({ freeByPromo }),
  setProjectId: (projectId) => set({ projectId, estimateId: null }),
  setEstimateId: (estimateId) => set({ estimateId }),
  setDeliveryType: (deliveryType) => set({ deliveryType }),
  setDeliveryPrice: (deliveryPrice) => set({ deliveryPrice }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setRecipientName: (recipientName) => set({ recipientName, recipientNameError: false }),
  setRecipientNameError: (recipientNameError) => set({ recipientNameError }),
  reset: () => set(initialState)
}));
