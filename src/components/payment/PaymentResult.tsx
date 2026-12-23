"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  ArrowRight,
  BookOpen,
} from "lucide-react";

import { getMyPaymentHistory } from "@/services/payment.service";

type ResultType = "success" | "fail" | "cancel";

interface Props {
  type: ResultType;
}

const config = {
  success: {
    title: "Payment Successful!",
    description: "Your payment has been received. Check your enrollment status below.",
    icon: CheckCircle,
    color: "text-green-600",
    background: "bg-green-50",
  },
  fail: {
    title: "Payment Failed",
    description: "We could not confirm your payment. Please check your payment history.",
    icon: XCircle,
    color: "text-red-600",
    background: "bg-red-50",
  },
  cancel: {
    title: "Payment Cancelled",
    description: "Your payment process was cancelled.",
    icon: AlertCircle,
    color: "text-yellow-600",
    background: "bg-yellow-50",
  },
};

export default function PaymentResult({ type }: Props) {
  const searchParams = useSearchParams();
  const transactionId = searchParams.get("transactionId");

  const [loading, setLoading] = useState(true);
  const [verifiedPayment, setVerifiedPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState("UNKNOWN");

  useEffect(() => {
    let active = true;

    async function checkPayment() {
      try {
        const result = await getMyPaymentHistory();

        const payments = result?.payments ?? [];
        const payment = payments.find(
          (item: { transactionId?: string; status?: string }) =>
            transactionId &&
            item.transactionId === transactionId,
        );

        if (!active) return;

        if (payment) {
          setPaymentStatus(payment.status ?? "UNKNOWN");
          setVerifiedPayment(payment.status === "SUCCESS");
        }
      } catch {
        if (active) {
          setPaymentStatus("Unable to retrieve payment status");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    checkPayment();

    return () => {
      active = false;
    };
  }, [transactionId]);

  const details = config[type];
  const Icon = details.icon;

  const successConfirmed = type === "success" && verifiedPayment;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border bg-white p-8 text-center shadow-sm">
        <div className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full ${details.background}`}>
          <Icon size={42} className={details.color} />
        </div>

        <h1 className="text-3xl font-extrabold text-gray-900">
          {successConfirmed
            ? details.title
            : type === "success"
              ? "Checking Payment..."
              : details.title}
        </h1>

        <p className="mt-3 leading-7 text-gray-500">
          {successConfirmed
            ? "Your payment has been verified by the server."
            : details.description}
        </p>

        {loading ? (
          <div className="mt-7 flex items-center justify-center gap-2 text-sm text-blue-700">
            <Loader2 className="animate-spin" size={18} />
            Checking your payment status...
          </div>
        ) : (
          <div className="mt-7 rounded-xl bg-gray-50 p-4 text-left">
            <p className="text-sm text-gray-500">Transaction ID</p>
            <p className="mt-1 break-all font-mono text-sm font-semibold text-gray-900">
              {transactionId ?? "Not available"}
            </p>

            <p className="mt-4 text-sm text-gray-500">Server payment status</p>
            <p className={`mt-1 font-bold ${
              paymentStatus === "SUCCESS"
                ? "text-green-600"
                : "text-gray-800"
            }`}>
              {paymentStatus}
            </p>
          </div>
        )}

        {!loading && type === "success" && !verifiedPayment && (
          <p className="mt-4 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
            Payment is not yet confirmed. Please refresh your payment history later.
            Do not make another payment until you check its status.
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/student/dashboard"
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
          >
            Go to Dashboard <ArrowRight size={18} />
          </Link>

          <Link
            href="/courses"
            className="flex items-center justify-center gap-2 rounded-xl border px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
          >
            <BookOpen size={18} /> Browse Courses
          </Link>
        </div>
      </div>
    </main>
  );
}
