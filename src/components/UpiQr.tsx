"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function UpiQr({ amount, upiId = "aapkasalon@upi" }: { amount: number; upiId?: string }) {
  const [src, setSrc] = useState<string>("");

  useEffect(() => {
    const pa = "upi://pay";
    const params = new URLSearchParams({
      pa: upiId,
      pn: "Aapka Salon",
      am: amount.toFixed(2),
      cu: "INR",
      tn: `Salon bill ${amount}`,
    });
    const uri = `${pa}?${params.toString()}`;
    QRCode.toDataURL(uri, {
      width: 220,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
      errorCorrectionLevel: "M",
    })
      .then(setSrc)
      .catch(() => setSrc(""));
  }, [amount, upiId]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="rounded-2xl border border-ink-300 bg-white p-2 shadow-card">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="UPI QR" width={200} height={200} />
        ) : (
          <div className="h-[200px] w-[200px] animate-pulse rounded-lg bg-ink-100" />
        )}
      </div>
      <p className="text-xs font-semibold text-ink-700">UPI: {upiId}</p>
    </div>
  );
}