"use client";

import dynamic from "next/dynamic";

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
  return (
    <>
      <LoginPopupModal />
      <AccountVerifiedModal />
      <NiaChatbot />
    </>
  );
}
