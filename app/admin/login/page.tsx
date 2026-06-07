"use client";

import { useFormState, useFormStatus } from "react-dom";
import { loginAdmin } from "@/app/actions/admin-auth";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-navy text-white font-manjari font-semibold text-[14px] py-2.5 rounded-[8px] hover:bg-navy-90 transition-colors disabled:opacity-60"
    >
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}

export default function AdminLoginPage() {
  const [state, action] = useFormState(loginAdmin, null);

  return (
    <div className="min-h-screen bg-[#F0F2F5] flex items-center justify-center px-4">
      <div className="w-full max-w-[360px]">
        <div className="mb-8 text-center">
          <span className="font-manjari font-bold text-[28px] text-navy tracking-[-0.01em]">
            Vasthavam
          </span>
          <p className="font-manjari text-[13px] text-[#8794AD] mt-1">
            Admin panel
          </p>
        </div>

        <form
          action={action}
          className="bg-white rounded-[12px] border border-[#D1D9E6] p-7 shadow-[0_2px_12px_rgba(27,42,74,0.07)]"
        >
          <h1 className="font-manjari font-bold text-[16px] text-navy mb-5">
            Sign in
          </h1>

          {state?.error && (
            <div className="mb-4 rounded-[7px] bg-[#FEF2F2] border border-[#FCA5A5] px-3 py-2 font-manjari text-[13px] text-[#B82B2B]">
              {state.error}
            </div>
          )}

          <label className="block font-manjari text-[12px] font-semibold text-[#4A5878] mb-1.5">
            Password
          </label>
          <input
            type="password"
            name="password"
            required
            autoFocus
            className="w-full border border-[#D1D9E6] rounded-[8px] px-3 py-2.5 font-manjari text-[14px] text-navy outline-none focus:border-teal transition-colors mb-5"
            placeholder="Enter admin password"
          />

          <SubmitButton />
        </form>
      </div>
    </div>
  );
}
