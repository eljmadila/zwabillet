import React from "react";
import { Currency, Event } from "@/types";
import { formatCurrency } from "@/lib/api";

interface EventCardProps {
  event: Event;
  currency: Currency;
}

export function EventCard({ event, currency }: EventCardProps) {
  const lowestTier = event.ticket_tiers?.[0];
  const price = lowestTier
    ? currency === "CDF"
      ? lowestTier.price_cdf
      : lowestTier.price_usd
    : "0";

  return (
    <article className="group border border-zinc-200 p-5 transition hover:border-zinc-950 dark:border-zinc-800 dark:hover:border-white">
      {event.image && (
        <div className="mb-4 h-44 w-full overflow-hidden border border-zinc-200 dark:border-zinc-800">
          <img
            src={event.image}
            alt={event.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium tracking-[0.25em] text-zinc-500 uppercase">
          {event.category}
        </span>
        <span className="border border-zinc-300 px-2.5 py-0.5 text-[10px] tracking-[0.2em] uppercase dark:border-zinc-700">
          {event.city}
        </span>
      </div>
      <h3 className="mt-3 text-lg font-medium">{event.title}</h3>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        {event.venue_name}
      </p>
      {lowestTier && (
        <div className="mt-4 border-t border-zinc-200 pt-3 text-sm dark:border-zinc-800">
          À partir de <strong>{formatCurrency(price, currency)}</strong>
        </div>
      )}
    </article>
  );
}
