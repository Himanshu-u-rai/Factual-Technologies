'use client';

import React from "react";
import { openConsentPreferences } from "@/lib/legal";

interface ConsentTriggerButtonProps {
  label?: string;
  className?: string;
}

/** Button allowing Data Principals to open consent preferences or withdraw consent in one click. */
export default function ConsentTriggerButton({
  label = "Consent Settings",
  className = "",
}: ConsentTriggerButtonProps) {
  return (
    <button
      type="button"
      onClick={openConsentPreferences}
      className={className}
    >
      {label}
    </button>
  );
}
