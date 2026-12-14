import { useState } from "react";
import { cn } from "@/lib/utils";
import { EVENTS } from "../content";
import { Barcode, Mark, Postmark } from "./ui";

const PAYLOAD = (id: string) => `{
  "id": "whd_abc123",
  "event": "email.${id}",
  "created_at": "2026-12-04T09:41:07Z",
  "data": {
    "email_send_id": 1842,
    "message_id": "<…@acme.dev>",
    "to": ["riya@gmail.com"]
  }
}`;

/** One message as a parcel label. Pick an event to see what your app receives. */
export function TrackingLabel() {
  const [id, setId] = useState("delivered");
  const ev = EVENTS.find((e) => e.id === id)!;
  return (
    <div className="on-paper grid overflow-hidden rounded-[10px] bg-fog text-ink lg:grid-cols-[1.15fr_1fr]">
      <div className="relative p-6 md:p-10">
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-center gap-3">
            <Mark className="h-9 w-9" />
            <div className="text-[34px] font-[640] leading-none tracking-[-0.04em] md:text-[44px]">No. 1842</div>
          </div>
          <div key={id} className={cn("thump -mt-2 hidden sm:block", ev.tone === "bad" ? "text-[#c23c12]" : ev.tone === "wait" ? "text-ink/55" : "text-[#14694a]")}>
            <Postmark top="Mailvoidr" mid={ev.label} bottom="4 Dec 09 41" className="w-[210px]" />
          </div>
        </div>
        <dl className="mt-8 grid grid-cols-2 gap-6 border-y-[3px] border-ink py-5 text-[15px]">
          <div>
            <dt className="text-[13px] text-ink/60">From</dt>
            <dd className="mt-1 font-semibold">hello@acme.dev</dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink/60">To</dt>
            <dd className="mt-1 font-semibold">riya@gmail.com</dd>
          </div>
        </dl>
        <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
          {EVENTS.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                aria-pressed={e.id === id}
                onMouseEnter={() => setId(e.id)}
                onFocus={() => setId(e.id)}
                onClick={() => setId(e.id)}
                className={cn("-mx-3 flex min-h-11 w-[calc(100%+24px)] items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors", e.id === id && "bg-ink text-fog")}
              >
                <span
                  className={cn(
                    "h-3 w-3 shrink-0 rounded-[3px]",
                    e.tone === "ok" ? "bg-mint" : e.tone === "wait" ? "bg-[#9aa69f]" : "bg-signal",
                  )}
                />
                <span className="text-[16px] font-semibold">{e.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <Barcode seed="mailvoidr-1842" className="mt-8 h-16 w-full" />
      </div>
      <div className="flex flex-col justify-between gap-8 bg-ink p-6 text-fog md:p-10">
        <div>
          <p className="text-[24px] font-[540] leading-tight tracking-[-0.025em]">{ev.note}</p>
          <p className="mt-2 text-[15px] text-ash">Your app gets this, signed so you can check it's from us</p>
        </div>
        <pre className="noscroll overflow-x-auto text-[13px] leading-[1.85] text-ash">
          {PAYLOAD(id)
            .split("\n")
            .map((l, i) => (
              <div key={i} className={cn(l.includes('"event"') && "text-mint")}>
                {l}
              </div>
            ))}
        </pre>
        <p className="text-[14px] text-dim">Webhooks start on the Starter plan. Opened and clicked need tracking turned on.</p>
      </div>
    </div>
  );
}
