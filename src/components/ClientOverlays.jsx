"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const LoginPopupModal = dynamic(() => import("@/components/LoginPopupModal"), {
  ssr: false,
});
const AccountVerifiedModal = dynamic(() => import("@/components/AccountVerifiedModal"), {
  ssr: false,
});
const NiaChatbot = dynamic(() => import("@/components/NiaChatbot"), {
  ssr: false,
});

export default function ClientOverlays() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <LoginPopupModal />
      <AccountVerifiedModal />
      <NiaChatbot />
    </>
  );
}
