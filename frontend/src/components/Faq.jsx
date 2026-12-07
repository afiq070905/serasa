import { useState } from "react";
import { faqs } from "../data";

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(null);
  return (
    <div className="mx-auto max-w-xl divide-y divide-neutral-200">
      {faqs.map((f, i) => {
        const open = openIndex === i;
        return (
          <div key={f.q} className="py-3">
            <button className="flex w-full items-center justify-between text-left text-sm font-semibold"
              aria-expanded={open} onClick={() => setOpenIndex(open ? null : i)}>
              {f.q}
              <span className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden="true">⌄</span>
            </button>
            <div className={`grid transition-all duration-300 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <div className="overflow-hidden">
                <p className="mt-2 text-xs leading-relaxed">{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
