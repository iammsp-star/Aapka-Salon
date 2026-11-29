"use client";

import { MessageCircle, Check } from "lucide-react";

export function WhatsAppBubble({
  message,
  time,
  sent,
}: {
  message: string;
  time?: string;
  sent?: boolean;
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
        <MessageCircle className="h-4 w-4" />
      </div>
      <div className="flex-1">
        <div className="rounded-2xl rounded-tl-sm bg-emerald-50 p-3 text-sm text-ink-900 shadow-card">
          {message}
        </div>
        {time && (
          <div className="mt-1 flex items-center gap-1 text-[10px] text-ink-500">
            {time}
            {sent && <Check className="h-3 w-3 text-sky-500" />}
          </div>
        )}
      </div>
    </div>
  );
}

export function WhatsAppPreviewCard({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div className="card p-3">
      <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
        {title}
      </p>
      <WhatsAppBubble message={message} time="abhi" sent />
    </div>
  );
}