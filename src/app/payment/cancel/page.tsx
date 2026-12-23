import { Suspense } from "react";
import PaymentResult from "@/components/payment/PaymentResult";

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <PaymentResult type="cancel" />
    </Suspense>
  );
}
