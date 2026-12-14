export type Step = "shipping" | "payment" | "review" | "verify" | "success";

export type ShippingMethod = "standard" | "express";

export interface FormData {
  name: string;
  address: string;
  city: string;
  zip: string;
  shippingMethod: ShippingMethod;
  cardNumber: string;
  expiry: string;
  cvv: string;
  promoCode: string;
  promoApplied: boolean;
}

export interface DynamicCheckoutProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
}

export const INITIAL_FORM_DATA: FormData = {
  name: "",
  address: "",
  city: "",
  zip: "",
  shippingMethod: "standard",
  cardNumber: "",
  expiry: "",
  cvv: "",
  promoCode: "",
  promoApplied: false,
};
