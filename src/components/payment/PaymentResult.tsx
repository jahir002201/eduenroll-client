"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  ArrowRight,
  BookOpen,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { getMyPaymentHistory } from "@/services/payment.service";

type ResultType = "success" | "fail" | "cancel";

interface Props {
  type: ResultType;
}

interface Payment {
  transactionId?: string;
  status?: string;
}

const config = {
  success: {
    title: "Payment Successful!",
    description: "Your payment has been verified by our server.",
    icon: CheckCircle,
    color: "text-emerald-600",
    background: "bg-emerald-50",
  },
  fail: {
    title: "Payment Failed",
    description: "We could not confirm your payment.",
    icon: XCircle,
    color: "text-red-600",
    background: "bg-red-50",
  },
  cancel: {
    title: "Payment Cancelled",
    description: "Your payment process was cancelled.",
    icon: AlertCircle,
    color: "text-amber-600",
    background: "bg-amber-50",
  },
};

export default function PaymentResult({ type }: Props) {
  const searchParams = useSearchParams();
  const transactionId = searchParams.get("transactionId");

  const [loading, setLoading] = useState(true);
  const [verifiedPayment, setVerifiedPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState("UNKNOWN");
  const [error, setError] = useState("");

  const checkPayment = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getMyPaymentHistory();

      // Adjust this line if your service returns a different shape.
      const payments: Payment[] = Array.isArray(result?.payments)
        ? result.payments
        : [];

      const payment = payments.find(
        (item) => item.transactionId === transactionId,
      );

      if (payment) {
        const status = payment.status ?? "UNKNOWN";

        setPaymentStatus(status);
        setVerifiedPayment(status === "SUCCESS");
      } else {
        setPaymentStatus("NOT FOUND");
        setVerifiedPayment(false);
      }
    } catch {
      setError("Unable to retrieve your payment status. Please try again.");
      setPaymentStatus("UNAVAILABLE");
      setVerifiedPayment(false);
    } finally {
      setLoading(false);
    }
  }, [transactionId]);

  useEffect(() => {
    checkPayment();
  }, [checkPayment]);

  const details = config[type];
  const Icon = details.icon;

  const successConfirmed = verifiedPayment;
  const isPending =
    paymentStatus === "PENDING" ||
    paymentStatus === "UNKNOWN" ||
    paymentStatus === "NOT FOUND";

  const title = loading
    ? "Checking Payment..."
    : successConfirmed
      ? "Payment Successful!"
      : type === "success"
        ? "Payment Not Confirmed"
        : details.title;

  const description = loading
    ? "Please wait while we verify your transaction."
    : successConfirmed
      ? "Your payment has been verified by our server. Your enrollment status will reflect the confirmed payment."
      : error ||
        (type === "success"
          ? "We have not confirmed this payment yet. Please check again later."
          : details.description);

  const StatusIcon = successConfirmed
    ? CheckCircle
    : loading
      ? Loader2
      : type === "success"
        ? AlertCircle
        : Icon;

  const statusColor = successConfirmed
    ? "text-emerald-600"
    : loading
      ? "text-blue-600"
      : type === "success"
        ? "text-amber-600"
        : details.color;

  const statusBackground = successConfirmed
    ? "bg-emerald-50"
    : loading
      ? "bg-blue-50"
      : type === "success"
        ? "bg-amber-50"
        : details.background;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">

        {/* Status Header */}
        <div className="px-6 pb-8 pt-10 text-center sm:px-10">
          <div
            className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full ${statusBackground}`}
          >
            <StatusIcon
              size={42}
              className={`${statusColor} ${
                loading ? "animate-spin" : ""
              }`}
            />
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {title}
          </h1>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-slate-500">
            {description}
          </p>
        </div>

        {/* Payment Details */}
        {!loading && (
          <div className="mx-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:mx-10">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck size={18} className="text-blue-700" />
              <h2 className="text-sm font-bold text-slate-800">
                Transaction Details
              </h2>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Transaction ID
              </p>
              <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-800">
                {transactionId || "Not available"}
              </p>
            </div>

            <div className="mt-5 border-t border-slate-200 pt-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Server Payment Status
              </p>

              <p
                className={`mt-1 text-sm font-bold ${
                  paymentStatus === "SUCCESS"
                    ? "text-emerald-600"
                    : paymentStatus === "FAILED"
                      ? "text-red-600"
                      : "text-amber-600"
                }`}
              >
                {paymentStatus}
              </p>
            </div>
          </div>
        )}

        {/* Pending Notice */}
        {!loading && !successConfirmed && type === "success" && (
          <div className="mx-6 mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800 sm:mx-10">
            <strong>Important:</strong> Do not make another payment until you
            check your payment history. If the gateway callback is still
            processing, your status may update later.
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-3 px-6 pb-8 pt-7 sm:px-10">
          {!loading && !successConfirmed && (
            <button
              onClick={checkPayment}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <RefreshCw size={18} />
              Check Payment Again
            </button>
          )}

          <Link
            href="/student/dashboard"
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800"
          >
            Go to Dashboard
            <ArrowRight size={18} />
          </Link>

          <Link
            href="/courses"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <BookOpen size={18} />
            Browse Courses
          </Link>
        </div>
      </div>
    </main>
  );
}
