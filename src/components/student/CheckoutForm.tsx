"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CreditCard, ShieldCheck } from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { initiatePayment } from "@/services/payment.service";
import { getApiError } from "@/services/auth.service";

export default function CheckoutForm() {
  const params = useParams<{ enrollmentId: string }>();

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    address: "",
    city: "",
    postcode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await initiatePayment({
        enrollmentId: params.enrollmentId,
        ...form,
      });

      const gatewayUrl =
        response.data?.GatewayPageURL ??
        response.data?.gatewayPageURL;

      if (!gatewayUrl) {
        throw new Error("Payment gateway URL was not returned by server.");
      }

      window.location.assign(gatewayUrl);
    } catch (err) {
      setError(getApiError(err));
      setLoading(false);
    }
  }

  const fields = [
    { name: "customerName", label: "Full Name", placeholder: "Your full name" },
    { name: "customerEmail", label: "Email", placeholder: "Your email", type: "email" },
    { name: "customerPhone", label: "Phone Number", placeholder: "01XXXXXXXXX", type: "tel" },
    { name: "address", label: "Address", placeholder: "Your address" },
    { name: "city", label: "City", placeholder: "Your city" },
    { name: "postcode", label: "Postcode", placeholder: "Your postcode" },
  ];

  return (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <>
        <Navbar />

        <main className="min-h-screen bg-gray-50 px-4 py-12">
          <div className="mx-auto max-w-2xl">
            <Link
              href="/student/dashboard"
              className="text-sm font-semibold text-blue-700 hover:underline"
            >
              ← Back to dashboard
            </Link>

            <div className="mt-6 rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-7">
                <div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3 text-blue-700">
                  <CreditCard size={28} />
                </div>
                <h1 className="text-3xl font-extrabold text-gray-900">
                  Secure Checkout
                </h1>
                <p className="mt-2 text-sm text-gray-500">
                  Enter your billing information to continue to SSLCommerz.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {fields.map((field) => (
                  <div key={field.name}>
                    <label
                      htmlFor={field.name}
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      {field.label}
                    </label>

                    <input
                      id={field.name}
                      name={field.name}
                      type={field.type ?? "text"}
                      value={form[field.name as keyof typeof form]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      required
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                ))}

                {error && (
                  <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div className="flex items-start gap-3 rounded-lg bg-green-50 p-4 text-sm text-green-800">
                  <ShieldCheck className="shrink-0" size={20} />
                  <p>
                    Secure payment processing. Your payment will be verified
                    by our server before enrollment activation.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-blue-700 px-6 py-4 font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Connecting to Payment Gateway..." : "Continue to Payment"}
                </button>
              </form>
            </div>
          </div>
        </main>
      </>
    </ProtectedRoute>
  );
}
