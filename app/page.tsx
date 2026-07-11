"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import RecordsBadge from "@/components/RecordsBadge";
import CategoryBarChart from "@/components/CategoryBarChart";

type Achievement = {
  id: number;
  person_name: string;
  achievement_type: string;
  title: string;
  organization: string;
  date: string;
  confidence: number;
};

function capitalize(s: string) {
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function Home() {
  const [records, setRecords] = useState<Achievement[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/achievements")
      .then((res) => res.json())
      .then((data) => setRecords(data.records))
      .finally(() => setLoading(false));
  }, []);

  const types = useMemo(() => {
    const list: string[] = [];
    records.forEach((r) => {
      if (!list.includes(r.achievement_type)) list.push(r.achievement_type);
    });
    return list;
  }, [records]);

  const categoryData = useMemo(() => {
    const order: string[] = [];
    const counts: { [k: string]: number } = {};
    records.forEach((r) => {
      const key = r.achievement_type;
      if (!(key in counts)) order.push(key);
      counts[key] = (counts[key] || 0) + 1;
    });
    return order.map((k) => ({ category: k, count: counts[k] }));
  }, [records]);

  const topContributor = useMemo(() => {
    const counts: { [k: string]: number } = {};
    records.forEach((r) => {
      counts[r.person_name] = (counts[r.person_name] || 0) + 1;
    });
    let top: string | null = null;
    let max = 0;
    Object.keys(counts).forEach((name) => {
      if (counts[name] > max) {
        max = counts[name];
        top = name;
      }
    });
    return top;
  }, [records]);

  const visible = filter === "all" ? records : records.filter((r) => r.achievement_type === filter);
  const noResults = records.length > 0 && visible.length === 0;

  const totalLabel = `${records.length} verified record${records.length === 1 ? "" : "s"} across ${types.length} categor${types.length === 1 ? "y" : "ies"}`;

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#f7f5f1] to-[#f0ede6] px-6 py-12">
      <div className="mx-auto w-full max-w-[920px]">
        <div className="mb-[26px] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-[14px]">
              <RecordsBadge />
            </div>
            <div className="mb-[6px] font-serif text-[27px] font-extrabold tracking-[-0.02em] text-[#182534]">
              Achievement Records
            </div>
            <div className="text-[14.5px] text-[#697586]">{loading ? "Loading records…" : totalLabel}</div>
          </div>
          <Link
            href="/upload"
            className="rounded-[9px] border border-[#d8d3c9] bg-white px-5 py-[11px] text-[13.5px] font-bold text-[#1e3a5f] shadow-[0_1px_2px_rgba(20,30,45,0.04)]"
          >
            + New Upload
          </Link>
        </div>

        <div className="mb-[22px] rounded-2xl border border-[#e5e1d8] bg-white p-6 px-[26px] shadow-[0_1px_2px_rgba(20,30,45,0.04),0_12px_32px_rgba(20,30,45,0.06)]">
          <div className="mb-[14px] text-xs font-bold tracking-[0.04em] text-[#4a5568] uppercase">
            Achievements by Category
          </div>
          <CategoryBarChart data={categoryData} height={240} />
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`rounded-full border px-4 py-2 text-[13px] font-bold transition-colors ${
              filter === "all"
                ? "border-[#1e3a5f] bg-[#1e3a5f] text-white"
                : "border-[#d8d3c9] bg-white text-[#4a5568]"
            }`}
          >
            All
          </button>
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`rounded-full border px-4 py-2 text-[13px] font-bold transition-colors ${
                filter === t
                  ? "border-[#1e3a5f] bg-[#1e3a5f] text-white"
                  : "border-[#d8d3c9] bg-white text-[#4a5568]"
              }`}
            >
              {capitalize(t)}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {visible.map((rec) => {
            const isTop = !!topContributor && rec.person_name === topContributor;
            return (
              <div
                key={rec.id}
                className={`relative rounded-[13px] border bg-white p-[18px] px-5 shadow-[0_1px_2px_rgba(20,30,45,0.04)] ${
                  isTop ? "border-[1.5px] border-[#1e3a5f] shadow-[0_4px_14px_rgba(30,58,95,0.12)]" : "border-[#e5e1d8]"
                }`}
              >
                {isTop && (
                  <div className="absolute -top-[11px] left-5 inline-flex w-fit items-center gap-[5px] rounded-full bg-[#1e3a5f] px-[10px] py-1 text-[10.5px] font-bold tracking-[0.04em] whitespace-nowrap text-white uppercase shadow-[0_4px_10px_rgba(30,58,95,0.25)]">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 2l2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.6-4.1 6.1-.6L12 2z"
                        stroke="#fff"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Top Contributor
                  </div>
                )}
                <div className="grid grid-cols-[1.3fr_0.9fr_1.6fr_1fr_0.9fr] items-center gap-4">
                  <div>
                    <div className="mb-[3px] text-[10.5px] font-bold tracking-[0.04em] text-[#8a8f98] uppercase">Name</div>
                    <div className="text-[14.5px] font-bold text-[#182534]">{rec.person_name}</div>
                  </div>
                  <div>
                    <div className="mb-[3px] text-[10.5px] font-bold tracking-[0.04em] text-[#8a8f98] uppercase">Type</div>
                    <div className="inline-block rounded-md bg-[#eef2f6] px-[9px] py-[3px] text-[13px] font-bold text-[#1e3a5f]">
                      {capitalize(rec.achievement_type)}
                    </div>
                  </div>
                  <div>
                    <div className="mb-[3px] text-[10.5px] font-bold tracking-[0.04em] text-[#8a8f98] uppercase">Title</div>
                    <div className="text-[13.5px] font-semibold text-[#182534]">{rec.title}</div>
                  </div>
                  <div>
                    <div className="mb-[3px] text-[10.5px] font-bold tracking-[0.04em] text-[#8a8f98] uppercase">Organization</div>
                    <div className="text-[13.5px] font-semibold text-[#182534]">{rec.organization}</div>
                  </div>
                  <div>
                    <div className="mb-[3px] text-[10.5px] font-bold tracking-[0.04em] text-[#8a8f98] uppercase">Date</div>
                    <div className="font-mono text-[13.5px] font-semibold text-[#182534]">{rec.date}</div>
                  </div>
                </div>
              </div>
            );
          })}

          {noResults && (
            <div className="py-9 text-center text-sm text-[#9a9fa8]">No achievements in this category.</div>
          )}
        </div>
      </div>
    </div>
  );
}
