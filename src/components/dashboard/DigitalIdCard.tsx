"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { Printer, RotateCw, ShieldCheck } from "lucide-react";
import { CommitteeAccount } from "@/types/enterprise";

export function DigitalIdCard({ member }: { member: CommitteeAccount }) {
  const [flipped, setFlipped] = useState(false);

  const verificationPayload = JSON.stringify({
    id: member.id,
    name: member.fullName,
    position: member.position,
    team: member.teamName,
    org: "AWS Student Builder Club — Nusa Putra University",
  });

  return (
    <div className="space-y-4 max-w-sm mx-auto">
      <div className="perspective-[1200px]">
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.55, ease: "easeInOut" }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative w-full aspect-[1.586/1] cursor-pointer"
          onClick={() => setFlipped((f) => !f)}
        >
          {/* FRONT */}
          <div
            style={{ backfaceVisibility: "hidden" }}
            className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#071426] via-[#0B1D36] to-[#030B17] border border-[#FF9900]/45 p-5 flex flex-col justify-between shadow-2xl overflow-hidden text-white"
          >
            <div className="absolute inset-0 bg-aws-grid opacity-35 pointer-events-none" />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="relative w-8 h-8">
                  <Image
                    src="/images/aws-sbc-logo.png"
                    alt="AWS SBC Logo"
                    fill
                    sizes="32px"
                    className="object-contain"
                  />
                </div>
                <div className="leading-tight">
                  <div className="text-[11px] font-extrabold tracking-tight">
                    AWS Student Builder Club
                  </div>
                  <div className="text-[9px] text-[#FF9900] font-semibold">
                    Nusa Putra University
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#FF9900]/20 border border-[#FF9900]/40 text-[9px] font-mono font-bold text-[#FF9900]">
                {member.id}
              </span>
            </div>

            <div className="relative z-10 flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={member.portraitUrl}
                alt={member.fullName}
                className="w-16 h-20 rounded-xl object-cover object-top border border-white/20 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-base font-extrabold truncate">
                  {member.fullName}
                </div>
                <div className="text-xs font-bold text-[#00CFFF] truncate">
                  {member.position}
                </div>
                <div className="text-[11px] text-[#B6C2D1] truncate mt-0.5">
                  {member.teamName}
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between text-[10px] text-[#B6C2D1] border-t border-white/10 pt-2">
              <span>Valid: 2026 – 2027</span>
              <span className="flex items-center gap-1 text-[#00CFFF] font-semibold">
                <ShieldCheck className="w-3 h-3" />
                Official Committee ID
              </span>
            </div>
          </div>

          {/* BACK */}
          <div
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            className="absolute inset-0 rounded-2xl bg-[#071426] border border-[#0972D3]/45 p-5 flex items-center justify-between gap-4 shadow-2xl text-white"
          >
            <div className="space-y-2 text-[11px] text-[#B6C2D1]">
              <div className="font-extrabold text-white text-xs">
                Verification & Responsibilities
              </div>
              <p className="leading-relaxed">
                This digital credential verifies active committee membership in
                the AWS Student Builder Club at Nusa Putra University, Sukabumi.
              </p>
              <div className="font-mono text-[10px] text-[#FF9900]">
                ID: {member.id}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-white shrink-0">
              <QRCodeSVG
                value={verificationPayload}
                size={88}
                bgColor="#FFFFFF"
                fgColor="#071426"
              />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0972D3]/20 border border-[#0972D3]/40 text-xs font-bold text-[#00CFFF] cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>{flipped ? "Show Front" : "Flip to QR Back"}</span>
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF9900] text-[#030B17] text-xs font-bold cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print / Save PDF</span>
        </button>
      </div>
    </div>
  );
}
