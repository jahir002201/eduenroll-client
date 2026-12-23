export type PaymentStatus =
  | "PENDING"
  | "SUCCESS"
  | "FAILED"
  | "CANCELLED";

export interface Payment {
  id: string;
  amount: string | number;
  currency: string;
  status: PaymentStatus;
  gateway: "SSLCOMMERZ" | "STRIPE";
  transactionId: string;
  created_at: string;
  updated_at: string;
  enrollment?: {
    id: string;
    status: string;
    course?: {
      id: string;
      title: string;
      slug: string;
    };
  };
}

export interface PaymentListResponse {
  payments: Payment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface InitiatePaymentInput {
  enrollmentId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  postcode: string;
}
