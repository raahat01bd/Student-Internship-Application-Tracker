"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BookmarkButton({
  internshipId,
  initialBookmarked,
  onToggle,
}: {
  internshipId: string;
  initialBookmarked: boolean;
  onToggle?: (bookmarked: boolean) => void;
}) {
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [loading, setLoading] = useState(false);

  const toggleBookmark = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internshipId }),
      });
      const data = await res.json();
      if (res.ok) {
        setBookmarked(data.bookmarked);
        onToggle?.(data.bookmarked);
        router.refresh();
      }
    } catch (err) {
      console.error("Bookmark toggle failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleBookmark}
      disabled={loading}
      title={bookmarked ? "Remove Bookmark" : "Bookmark Internship"}
      className="text-slate-400 hover:text-indigo-600 transition disabled:opacity-50"
    >
      {bookmarked ? (
        <svg className="w-6 h-6 text-indigo-600 fill-current" viewBox="0 0 24 24">
          <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
      ) : (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
          />
        </svg>
      )}
    </button>
  );
}