"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

const prefetchedUrls = new Set();

export default function ListingLink({
  href,
  prefetch,
  onMouseEnter,
  onFocus,
  onTouchStart,
  children,
  ...rest
}) {
  const router = useRouter();

  function triggerPrefetch() {
    if (typeof href !== "string" || !href.startsWith("/")) return;
    if (prefetchedUrls.has(href)) return;
    if (prefetchedUrls.size > 150) prefetchedUrls.clear();
    prefetchedUrls.add(href);
    router.prefetch(href);
  }

  return (
    <Link
      href={href}
      prefetch={prefetch}
      onMouseEnter={(e) => {
        triggerPrefetch();
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        triggerPrefetch();
        onFocus?.(e);
      }}
      onTouchStart={(e) => {
        triggerPrefetch();
        onTouchStart?.(e);
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
