"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Plus, Users, X } from "lucide-react";
import type { CrewPayload, MemberDTO } from "@/types";

interface CrewSwitchSheetProps {
  open: boolean;
  onClose: () => void;
  initialMode?: "switch" | "create" | "join";
  initialJoinCode?: string;
  payload: CrewPayload;
  activeMemberId: string;
  onSelectMember: (member: MemberDTO) => void;
  onCrewLoaded: (payload: CrewPayload, activeMember: MemberDTO) => void;
}

export function CrewSwitchSheet({
  open,
  onClose,
  initialMode = "switch",
  initialJoinCode = "",
  payload,
  activeMemberId,
  onSelectMember,
  onCrewLoaded,
}: CrewSwitchSheetProps) {
  const [mode, setMode] = useState<"switch" | "create" | "join">(initialMode);
  const [crewName, setCrewName] = useState("");
  const [yourName, setYourName] = useState("");
  const [city, setCity] = useState("");
  const [joinCode, setJoinCode] = useState(initialJoinCode);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    if (initialJoinCode) setJoinCode(initialJoinCode);
    setError(null);
  }, [open, initialMode, initialJoinCode]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!crewName.trim() || !yourName.trim()) {
      setError("Please enter a crew name and your first name.");
      return;
    }
    setBusy(true);
    try {
      const timezone =
        Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
      const res = await fetch("/api/crew", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crewName,
          creatorName: yourName,
          city: city || "Home",
          timezone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create crew.");
        return;
      }
      onCrewLoaded(data.payload, data.member);
      setCrewName("");
      setYourName("");
      setCity("");
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!joinCode.trim() || !yourName.trim()) {
      setError("Enter the invite code and your first name.");
      return;
    }
    setBusy(true);
    try {
      const timezone =
        Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const res = await fetch("/api/crew/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: joinCode,
          name: yourName,
          city: city || "Home",
          timezone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Crew code not found.");
        return;
      }
      onCrewLoaded(data.payload, data.member);
      setYourName("");
      setCity("");
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex items-end justify-center bg-black/72 backdrop-blur-[3px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[88%] overflow-y-auto no-scrollbar rounded-t-[26px] border-t border-x border-white/12 bg-gradient-to-b from-[#131C14] to-[#080C09] px-5 pt-4 pb-6 shadow-2xl"
          >
            <div className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-white/20" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[19px] font-extrabold text-[#F4F7F2]">
                  {mode === "create"
                    ? "Start a new crew"
                    : mode === "join"
                      ? "Join with invite code"
                      : payload.crew.name}
                </h2>
                <p className="text-[11.5px] text-[#A4AEA5] mt-0.5">
                  No password or email needed — just your name.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full border border-white/10 text-[#A4AEA5] hover:text-[#F4F7F2] cursor-pointer"
                aria-label="Close crew sheet"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-[13px] border border-white/10 bg-[#0A0F0B] p-1">
              {(["switch", "create", "join"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setMode(tab);
                    setError(null);
                  }}
                  className={`rounded-[9px] py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
                    mode === tab
                      ? "bg-[#B7FF00] text-[#101800]"
                      : "text-[#A4AEA5] hover:text-[#F4F7F2]"
                  }`}
                >
                  {tab === "switch" ? "Switch" : tab === "create" ? "Create" : "Join"}
                </button>
              ))}
            </div>

            {mode === "switch" && (
              <div className="mt-4 space-y-2">
                {payload.members.map((m) => {
                  const active = m.id === activeMemberId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onSelectMember(m);
                        onClose();
                      }}
                      className={`w-full rounded-[14px] border p-3 flex items-center justify-between text-left transition cursor-pointer ${
                        active
                          ? "border-[#B7FF00]/55 bg-[#B7FF00]/10"
                          : "border-white/9 bg-[#0E1410] hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-extrabold text-[#101800] shrink-0"
                          style={{ backgroundColor: m.avatarColor }}
                        >
                          {m.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-[#F4F7F2] flex items-center gap-1.5">
                            {m.name}
                            {m.isPaused && (
                              <span className="text-[9.5px] rounded-full bg-[#F5C26B]/15 text-[#F5C26B] px-1.5 py-0.5 font-semibold">
                                Paused
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#A4AEA5] truncate">
                            {m.city} · {m.goalStyle}
                          </div>
                        </div>
                      </div>
                      {active && <Check className="w-4 h-4 text-[#B7FF00] shrink-0" />}
                    </button>
                  );
                })}

                <div className="pt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMode("create")}
                    className="wl-btn-secondary flex items-center justify-center gap-1.5 !text-[12px] !py-2.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> New crew
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("join")}
                    className="wl-btn-secondary flex items-center justify-center gap-1.5 !text-[12px] !py-2.5"
                  >
                    <Users className="w-3.5 h-3.5" /> Join code
                  </button>
                </div>
              </div>
            )}

            {mode === "create" && (
              <form onSubmit={handleCreate} className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="create-crew-name"
                    className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-1"
                  >
                    Crew name
                  </label>
                  <input
                    id="create-crew-name"
                    name="crewName"
                    value={crewName}
                    onChange={(e) => setCrewName(e.target.value)}
                    placeholder="e.g., Sunday Walk Club"
                    maxLength={40}
                    className="w-full rounded-[13px] border border-white/10 bg-[#0A0F0B] px-3.5 py-2.5 text-[13px] text-[#F4F7F2] placeholder:text-[#A4AEA5]/55 focus:border-[#B7FF00]/55 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="create-your-name"
                      className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-1"
                    >
                      Your name
                    </label>
                    <input
                      id="create-your-name"
                      name="creatorName"
                      value={yourName}
                      onChange={(e) => setYourName(e.target.value)}
                      placeholder="e.g., Aarav"
                      maxLength={28}
                      className="w-full rounded-[13px] border border-white/10 bg-[#0A0F0B] px-3 py-2.5 text-[13px] text-[#F4F7F2] placeholder:text-[#A4AEA5]/55 focus:border-[#B7FF00]/55 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="create-city"
                      className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-1"
                    >
                      City (optional)
                    </label>
                    <input
                      id="create-city"
                      name="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Jaipur"
                      maxLength={28}
                      className="w-full rounded-[13px] border border-white/10 bg-[#0A0F0B] px-3 py-2.5 text-[13px] text-[#F4F7F2] placeholder:text-[#A4AEA5]/55 focus:border-[#B7FF00]/55 focus:outline-none"
                    />
                  </div>
                </div>
                {error && <p className="text-[11.5px] text-[#F5C26B]">{error}</p>}
                <button type="submit" disabled={busy} className="wl-btn-primary">
                  {busy ? "Creating line..." : "Create private crew"}
                </button>
              </form>
            )}

            {mode === "join" && (
              <form onSubmit={handleJoin} className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="join-code"
                    className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-1"
                  >
                    Invite code
                  </label>
                  <input
                    id="join-code"
                    name="joinCode"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="e.g., WAY-DEMO"
                    maxLength={16}
                    className="w-full rounded-[13px] border border-white/10 bg-[#0A0F0B] px-3.5 py-2.5 text-[13px] uppercase tracking-widest font-bold text-[#B7FF00] placeholder:text-[#A4AEA5]/45 placeholder:font-normal placeholder:tracking-normal focus:border-[#B7FF00]/55 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="join-your-name"
                      className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-1"
                    >
                      Your name
                    </label>
                    <input
                      id="join-your-name"
                      name="name"
                      value={yourName}
                      onChange={(e) => setYourName(e.target.value)}
                      placeholder="First name"
                      maxLength={28}
                      className="w-full rounded-[13px] border border-white/10 bg-[#0A0F0B] px-3 py-2.5 text-[13px] text-[#F4F7F2] placeholder:text-[#A4AEA5]/55 focus:border-[#B7FF00]/55 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="join-city"
                      className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5] block mb-1"
                    >
                      City (optional)
                    </label>
                    <input
                      id="join-city"
                      name="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., London"
                      maxLength={28}
                      className="w-full rounded-[13px] border border-white/10 bg-[#0A0F0B] px-3 py-2.5 text-[13px] text-[#F4F7F2] placeholder:text-[#A4AEA5]/55 focus:border-[#B7FF00]/55 focus:outline-none"
                    />
                  </div>
                </div>
                {error && <p className="text-[11.5px] text-[#F5C26B]">{error}</p>}
                <button type="submit" disabled={busy} className="wl-btn-primary">
                  {busy ? "Joining line..." : "Step onto the line"}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
