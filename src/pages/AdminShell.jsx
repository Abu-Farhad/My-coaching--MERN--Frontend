import { useMemo, useState } from "react";
import { http } from "../api/http";

function MenuItem({ label, allowed }) {
  return (
    <div
      className={`rounded-lg border px-3 py-2 text-sm ${allowed ? "bg-white" : "bg-slate-100 text-slate-400"}`}
    >
      {label} {!allowed && <span className="text-xs">(no permission)</span>}
    </div>
  );
}

export default function AdminShell() {
  const [accessToken, setAccessToken] = useState("");

  const [me, setMe] = useState(null);
  const [status, setStatus] = useState({ loading: false, error: "", ok: "" });

  const perms = useMemo(() => me?.user?.permissions ?? [], [me]);
  const can = (p) => perms.includes(p);

  async function fetchMe() {
    setStatus({ loading: true, error: "", ok: "" });
    setMe(null);

    try {
      const res = await http.get("/api/auth/me", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setMe(res.data);
      setStatus({ loading: false, error: "", ok: "Loaded user" });
    } catch (e) {
      setStatus({
        loading: false,
        ok: "",
        error: e?.response?.data?.message || e.message || "Failed",
      });
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="rounded-2xl border bg-white p-8 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Admin Area (RBAC)</h1>
              <p className="mt-1 text-sm text-slate-600">
                We will show/hide UI based on permissions from backend.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3">
            <label htmlFor="" className="text-sm font-medium">
              Access Token
            </label>
            <textarea
              name=""
              className="min-h-22.5 w-full rounded-lg border p-3 text-sm"
              placeholder="Paste access token here after login.."
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              id=""
            />
            <button
              onClick={fetchMe}
              disabled={!accessToken || status.loading}
              className="w-fit rounded-lg bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {status.loading ? "loading..." : "Load /me"}
            </button>
          </div>

          <div className="mt-6 grid gap-2">
            {status.ok && (
              <div className="text-sm text-green-700">{status.ok}</div>
            )}
            {status.error && (
              <div className="text-sm text-red-700">{status.error}</div>
            )}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border bg-slate-50 p-4">
              <div className="font-semibold">User</div>
              <pre className="mt-2 whitespace-pre-wrap text-sm">
                {me ? JSON.stringify(me, null, 2) : "-"}
              </pre>
            </div>

            <div className="rounded-xl border bg-slate-50 p-4">
              <div className="font-semibold">Permission-based Menu (demo)</div>
              <div className="mt-3 grid gap-2">
                <MenuItem label="Create Course" allowed={can("course:create")}/>
                <MenuItem label="Update Course" allowed={can("update:create")}/>
                <MenuItem label="Delete Course" allowed={can("delete:create")}/>
                <MenuItem label="Manage Roles" allowed={can("rbac:manage")}/>
                <MenuItem label="View Orders" allowed={can("order:read")}/>
              </div>
            </div>
          </div>

          <div className="mt-6 text-sm text-slate-600">Next: we'll replace "paste token" with a real AuthContext
          </div>

        </div>
      </div>
    </main>
  );
}
