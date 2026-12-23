import api from "@/lib/api";
import type {
  InitiatePaymentInput,
  PaymentListResponse,
} from "@/types/payment";

export async function getMyPayments(page = 1, limit = 50) {
  const response = await api.get<{
    success: boolean;
    data: PaymentListResponse;
  }>("/payments/my-payments", {
    params: { page, limit },
  });

  return response.data.data;
}

export async function initiatePayment(data: InitiatePaymentInput) {
  const response = await api.post("/payments/initiate", data);
  return response.data;
}


export async function getMyPaymentHistory(page = 1, limit = 50) {
  const response = await api.get("/payments/my-payments", {
    params: { page, limit },
  });

  return response.data.data;
}
