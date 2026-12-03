"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";

export default function SaveListingButton({ listingId, className = "", iconClassName = "h-4 w-4", ariaLabel = "Save property" }) {
  const { isSaved, toggleSave } = useAuth();
  const [saving, setSaving] = useState(false);
  const saved = Boolean(listingId && isSaved(listingId));

  async function toggle(event) {
    event.preventDefault();
    event.stopPropagation();
    if (saving || !listingId) return;
    setSaving(true);
    try {
      await toggleSave(listingId);
    } finally {
      setSaving(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={saving}
      aria-label={saved ? "Remove saved property" : ariaLabel}
      aria-pressed={saved}
      className={className}
    >
      <Heart className={`${iconClassName} ${saved ? "fill-red-600 text-red-600" : "text-red-600"}`} />
    </button>
  );
}
