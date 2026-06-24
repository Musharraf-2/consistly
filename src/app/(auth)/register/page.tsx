import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 block text-center text-xl font-semibold tracking-tight">
          Consist<span className="text-primary">ly</span>
        </Link>
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <h1 className="mb-1 text-xl font-semibold">Create your account</h1>
          <p className="mb-6 text-sm text-muted">Start building better habits today.</p>
          <RegisterForm />
        </div>
      </div>
    </main>
  );
}
