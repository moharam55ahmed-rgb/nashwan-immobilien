"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function OverviewPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/account/property-requests");
  }, [router]);

  return null;
}
