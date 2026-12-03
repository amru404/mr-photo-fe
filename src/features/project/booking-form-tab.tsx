"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, Receipt } from "lucide-react";
import { EmptyState } from "@/components/ui/notice";
import { Pill } from "@/components/ui/pill";
import type { ProjectBookingRequest } from "@/lib/types";
import { AnswerList, FileLinks, FileThumbs, hasAnswers } from "@/features/booking-form/answers-view";
import { fileSize } from "@/features/booking-form/files";

/**
 * The files the client uploaded with the booking form, as small thumbnails
 * in the project header (the payment proof first). Each opens full size.
 */
export function BookingFilesStrip({ booking, onOpen }: { booking: ProjectBookingRequest; onOpen: () => void }) {
  const files = booking.files ?? [];
  if (files.length === 0) return null;
  const proofId = booking.payment_proof?.id;

  return (
    <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-rule bg-surface/80 px-5 py-3">
      <p className="text-[13px] text-muted">
        {proofId ? "Payment proof & files from the booking form" : "Files from the booking form"}
      </p>
      <FileThumbs files={files} proofId={proofId} />
      <button type="button" onClick={onOpen} className="text-[13px] font-medium text-ink underline-offset-4 hover:underline">
        View form answers
      </button>
    </div>
  );
}

/** Everything the client sent through the booking form: the payment proof, then each answer with its uploads. */
export function BookingFormTab({ booking }: { booking: ProjectBookingRequest }) {
  const proof = booking.payment_proof ?? null;
  const answered = hasAnswers(booking.answer_snapshot, booking.files);

  if (!proof && !answered) {
    return (
      <EmptyState title="Nothing from the booking form">
        The client didn&apos;t answer any extra questions or upload files.{" "}
        <Link href={`/bookings/${booking.id}`} className="font-medium text-ink hover:underline">
          Open the booking request
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {proof && (
        <Panel
          title="Payment proof"
          aside={
            <Pill tone="warning">
              <Receipt className="size-3" aria-hidden="true" />
              DP proof
            </Pill>
          }
        >
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
            <FileLinks files={[proof]} size="lg" />
            <div className="min-w-0 text-[13px]">
              <p className="break-all font-medium text-ink">{proof.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-faint tabular">{fileSize(proof.size)}</p>
              <a href={proof.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 font-medium text-ink hover:underline">
                Open full size <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Panel>
      )}

      {answered && (
        <Panel
          title="Form answers"
          aside={
            <Link href={`/bookings/${booking.id}`} className="inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-ink">
              Booking request <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        >
          <AnswerList snapshot={booking.answer_snapshot} files={booking.files} className="px-5 py-4" />
        </Panel>
      )}
    </div>
  );
}

function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-card border border-line bg-surface">
      <header className="flex items-center justify-between gap-3 border-b border-rule px-5 py-3.5">
        <h2 className="deck-title">{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  );
}
