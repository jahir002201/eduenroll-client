"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  CreditCard,
  ShieldCheck,
  UserRound,
  Mail,
  Phone,
  MapPin,
  ArrowLeft,
  LockKeyhole,
  LoaderCircle,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { initiatePayment } from "@/services/payment.service";
import { getApiError } from "@/services/auth.service";

interface CheckoutFormData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  postcode: string;
}

export default function CheckoutForm() {
  const params = useParams<{ enrollmentId: string }>();

  const [form, setForm] = useState<CheckoutFormData>({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    address: "",
    city: "",
    postcode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await initiatePayment({
        ...form,
        customerName: form.customerName.trim(),
        customerEmail: form.customerEmail.trim(),
        customerPhone: form.customerPhone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        postcode: form.postcode.trim(),
        enrollmentId: params.enrollmentId,
      });

      const gatewayUrl = response.data?.gateway_url;

      if (!gatewayUrl) {
        throw new Error("Payment gateway URL not received.");
      }

      window.location.assign(gatewayUrl);
    } catch (err) {
      setError(getApiError(err));
      setLoading(false);
    }
  }

  const fields = [
    {
      name: "customerName",
      label: "Full Name",
      placeholder: "Enter your full name",
      icon: UserRound,
      type: "text",
    },
    {
      name: "customerEmail",
      label: "Email Address",
      placeholder: "you@example.com",
      icon: Mail,
      type: "email",
    },
    {
      name: "customerPhone",
      label: "Phone Number",
      placeholder: "01XXXXXXXXX",
      icon: Phone,
      type: "tel",
    },
    {
      name: "address",
      label: "Street Address",
      placeholder: "House, road, area",
      icon: MapPin,
      type: "text",
    },
    {
      name: "city",
      label: "City",
      placeholder: "Enter your city",
      icon: MapPin,
      type: "text",
    },
    {
      name: "postcode",
      label: "Postcode",
      placeholder: "Enter postcode",
      icon: MapPin,
      type: "text",
    },
  ] as const;

  return (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <>
        <Navbar />

        <main className="relative flex-1 overflow-hidden bg-slate-50 px-4 py-12 sm:py-16">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-100/60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-100/50 blur-3xl" />

          <div className="relative mx-auto max-w-3xl">
            <Link
              href="/student/dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-700"
            >
              <ArrowLeft size={16} />
              Back to dashboard
            </Link>

            <div className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
              <div className="bg-slate-950 px-6 py-8 text-white sm:px-10">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                    <CreditCard size={27} />
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
                      EduEnroll Checkout
                    </p>
                    <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                      Complete Your Enrollment
                    </h1>
                  </div>
                </div>

                <p className="mt-5 max-w-xl text-sm leading-6 text-slate-300">
                  You are one step away from starting your learning journey.
                  Provide your billing information to continue securely.
                </p>
              </div>

              <div className="p-6 sm:p-10">
                <div className="mb-7">
                  <h2 className="text-lg font-bold text-slate-900">
                    Billing Information
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Please provide accurate information for your transaction.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    {fields.map((field) => {
                      const Icon = field.icon;

                      return (
                        <div
                          key={field.name}
                          className={field.name === "address" ? "sm:col-span-2" : ""}
                        >
                          <label
                            htmlFor={field.name}
                            className="mb-2 block text-sm font-semibold text-slate-700"
                          >
                            {field.label}
                          </label>

                          <div className="relative">
                            <Icon
                              size={18}
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                              id={field.name}
                              name={field.name}
                              type={field.type}
                              value={form[field.name]}
                              onChange={handleChange}
                              placeholder={field.placeholder}
                              required
                              maxLength={
                                field.name === "postcode" ? 10 : undefined
                              }
                              autoComplete={
                                field.name === "customerName"
                                  ? "name"
                                  : field.name === "customerEmail"
                                    ? "email"
                                    : field.name === "customerPhone"
                                      ? "tel"
                                      : field.name === "address"
                                        ? "street-address"
                                        : field.name === "city"
                                          ? "address-level2"
                                          : "postal-code"
                              }
                              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                    <div className="flex gap-3">
                      <ShieldCheck
                        size={23}
                        className="shrink-0 text-emerald-600"
                      />

                      <div>
                        <h3 className="font-bold text-emerald-900">
                          Secure payment protection
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-emerald-800">
                          Your transaction is processed through SSLCommerz.
                          Enrollment is activated only after server-side
                          payment verification.
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-700 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle size={19} className="animate-spin" />
                        Connecting to payment gateway...
                      </>
                    ) : (
                      <>
                        <LockKeyhole size={18} />
                        Continue to Secure Payment
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs text-slate-400">
                    Protected checkout powered by SSLCommerz
                  </p>
                </form>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </>
    </ProtectedRoute>
  );
}
