import React, { useEffect, useState } from "react";
import { http } from "../api/http";

export default function HomePage() {

    const [api,setApi]=useState({loading:true,error:"",data:null})

    useEffect(()=>{
        let alive=true;

        (async()=>{
            try {
                const res=await http.get("/api/health");
                if(!alive)return
                setApi({loading:false,error:"",data:res.data});
            } catch (e) {
                if(!alive)return;
                setApi({
                    loading:false,
                    error:e?.response?.data?.message || e.message || "API error"
                })
            }
        })()

        return ()=>{
            alive=false;
        }
    },[])

  return (
    <main className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div className="font-bold text-lg">Paid Coaching LMS</div>
          <div className="text-sm text-slate-600">Module 1: Setup</div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="rounded-2xl bg-white p-8 shadow-sm border">
          <h1 className="text-3xl font-bold">Project is running ✅</h1>
          <p className="mt-2 text-slate-600">
            Backend health status (Axios → Express):
          </p>

          <div className="mt-6 rounded-xl bg-slate-50 p-4 border text-sm">
            {api.loading && <div>Loading API...</div>}
            {!api.loading && api.error && (
              <div className="text-red-600">Error: {api.error}</div>
            )}
            {!api.loading && api.data && (
              <pre className="whitespace-pre-wrap">{JSON.stringify(api.data, null, 2)}</pre>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
