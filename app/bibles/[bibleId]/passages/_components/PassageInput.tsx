"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type PassageInputProps = {
  bibleId: string;
};

const inputClassName =
  "min-h-11 rounded-lg border border-slate-500 bg-white px-3 font-mono text-sm placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none";

/**
 * A form for choosing a passage by its first and last verse IDs. Submitting it opens
 * that passage's page.
 */
export const PassageInput = ({ bibleId }: PassageInputProps) => {
  const router = useRouter();
  const [startVerseId, setStartVerseId] = useState("");
  const [endVerseId, setEndVerseId] = useState("");

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    //A passage ID is two verse IDs joined by a hyphen: GEN.1.1-GEN.1.3
    const passageId = `${startVerseId.trim()}-${endVerseId.trim()}`;
    router.push(`/bibles/${bibleId}/passages/${encodeURIComponent(passageId)}`);
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5 p-5">
      <p className="text-sm text-slate-600">
        Enter two verse IDs to find a passage. If you are having trouble finding
        verse IDs, check out our{" "}
        <a
          className="text-blue-700 underline"
          href="https://docs.api.bible/guides/verses"
        >
          Verses Guide
        </a>
        .
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          First verse ID
          <input
            className={inputClassName}
            value={startVerseId}
            placeholder="GEN.1.1"
            required
            onChange={(e) => setStartVerseId(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Last verse ID
          <input
            className={inputClassName}
            value={endVerseId}
            placeholder="GEN.1.3"
            required
            onChange={(e) => setEndVerseId(e.target.value)}
          />
        </label>
      </div>

      <button
        type="submit"
        className="min-h-10 self-start rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700"
      >
        Go to passage
      </button>
    </form>
  );
};
