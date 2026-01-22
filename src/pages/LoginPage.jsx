import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { http } from "../api/http";

const schema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "Min 6 characters"),
});

export default function LoginPage() {
  const [status, setStatus] = useState({ loading: false, error: "", ok: "" });
  const [accessToken, setAccessToken] = useState("");
  const [me, setMe] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "admin@demo.com", password: "password123" },
  });

  async function onSubmit(values) {
    setStatus({ loading: true, error: "", ok: "" });
    setMe(null);

    try {
      const res = await http.post("/api/auth/login", values);
      setAccessToken(res.data.accessToken);
      setStatus({ loading: false, error: "", ok: "Logged in" });
    } catch (e) {
      setAccessToken("");
      setStatus({
        loading: false,
        ok: "",
        error: e?.response?.data?.message || e.message || "Login failed",
      });
    }
  }

  async function callMe() {
    setStatus({ loading: true, error: "", ok: "" });
    setMe(null);

    try {
      const res = await http.get("/api/auth/me", {
        headers: { Authorization: `Beared ${accessToken}` },
      });
      setMe(res.data);
      setStatus({ loading: false, error: "", ok: "Fetched /me" });
    } catch (e) {
      setStatus({
        loading: false,
        ok: "",
        error: e?.response?.data?.message || e.message || "Failed /me",
      });
    }
  }

  async function refreshAccessToken() {
    setStatus({ loading: true, error: "", ok: "" });
    try {
      const res = await http.post("/api/auth/refresh");
      setAccessToken(res.data.accessToken);
      setStatus({ loading: false, error: "", ok: "Refreshed token" });
    } catch (e) {
      setAccessToken("");
      setStatus({
        loading: false,
        ok: "",
        error: e?.response?.data?.message || e.message || "Refresh failed",
      });
    }
  }

  async function logout() {
    setStatus({ loading: true, error: "", ok: "" });
    try {
      await http.post("/api/auth/logout");
      setAccessToken("");
      setMe(null);
      setStatus({ loading: false, error: "", ok: "Logged out" });
    } catch (e) {
      setStatus({
        loading: false,
        ok: "",
        error: e?.response?.data?.message || e.message || "Logout failed",
      });
    }
  }
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-xl px-4 py-4">
        <div className="rounded-2xl border bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold">Login</h1>
          <p className="mt-1 text-sm text-slate-600">
            Demo creds: <span className="font-medium">admin@demo.com</span>
            <span className="font-medium ml-2">password123</span>
          </p>
          <form
            action=""
            className="mt-6 space-y-4"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div>
              <label htmlFor="" className="block text-sm font-medium">
                Email
              </label>
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2"
                placeholder="you@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium">Password</label>
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2"
                type="password"
                placeholder="******"
                {...register("password")}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            <button
              disabled={status.loading}
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
            >
              {status.loading ? "Working..." : "Login"}
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              disabled={!accessToken || status.loading}
              onClick={callMe}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50"
            >
              call /me
            </button>
            <button
              disabled={status.loading}
              onClick={refreshAccessToken}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50"
            >
              Refresh token
            </button>
            <button
              disabled={status.loading}
              onClick={logout}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50"
            >
              Logout
            </button>
          </div>
          <div className="mt-4 rounded-xl border bg-slate-50 p-3 text-sm">
            <div className="font-semibold">Status</div>
            {status.ok && (
              <div className="mt-1 text-green-700">{status.ok}</div>
            )}
            {status.error && (
              <div className="mt-1 text-red-700">{status.error}</div>
            )}
          </div>

          <div className="mt-4 rounded-xl border bg-slate-50 p-3 text-sm">
            <div className="font-semibold">Access Token (short preview)</div>
            <div className="mt-1 break-all text-slate-700">
              {accessToken ? accessToken.slice(0, 40) + "..." : "—"}
            </div>
          </div>

            <div className="mt-4 rounded-xl border bg-slate-50 p-3 text-sm">
            <div className="font-semibold">/me response</div>
            <pre className="mt-2 whitespace-pre-wrap">
              {me ? JSON.stringify(me, null, 2) : "—"}
            </pre>
          </div>
          
        </div>
      </div>
    </main>
  );
}
