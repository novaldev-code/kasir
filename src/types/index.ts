export type UserRole = "admin" | "user";

export type PaymentMethod = "cash" | "midtrans";
export type PaymentStatus =
  | "pending"
  | "challenge"
  | "paid"
  | "failed"
  | "expired"
  | "cancelled"
  | "refunded";
export type PaymentProvider = "midtrans";

export type ProductFormInput = {
  name: string;
  sku: string;
  price: number;
  stock: number;
  unit: string;
};

export type CartItemInput = {
  productId: number;
  quantity: number;
};

export type CheckoutResult = {
  transactionId: number;
  invoiceNumber: string;
  totalPrice: number;
  payment: number;
  change: number;
  createdAt: Date;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentProvider: PaymentProvider | null;
  snapToken: string | null;
  snapRedirectUrl: string | null;
};

export type DashboardSummary = {
  todaySales: number;
  transactionCount: number;
  revenue: number;
};