"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "../lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(
    e: React.MouseEvent<HTMLButtonElement>
  ) {
    e.preventDefault();

    try {
      setLoading(true);

      const data = await login(email, password);

      console.log("LOGIN RESPONSE", data);

      localStorage.setItem("access", data.access);
      localStorage.setItem("refresh", data.refresh);

      if (data.user) {
        localStorage.setItem("hmis_user", JSON.stringify(data.user));
      }

      router.push("/");
    } catch (err) {
      console.error("LOGIN ERROR", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-lg">
        <h1 className="mb-6 text-center text-2xl font-bold">
          HMIS Login
        </h1>

        <input
          type="email"
          placeholder="Email Address"
          className="mb-4 w-full rounded border p-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="mb-6 w-full rounded border p-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleLogin(
                e as unknown as React.MouseEvent<HTMLButtonElement>
              );
            }
          }}
        />

        <button
          type="button"
          disabled={loading}
          onClick={handleLogin}
          className="w-full rounded bg-blue-700 p-3 font-semibold text-white transition hover:bg-blue-800 disabled:bg-gray-400"
        >
          {loading ? "Signing In..." : "Login"}
        </button>
      </div>
    </main>
  );
}
