"use client";

import Image from "next/image";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PAYMENTMETHOD, type PaymentProviderKey } from "@/lib/constants";

/** Bank select with logos. Inactive methods are listed but disabled —
 *  only Telebirr is live for now (see src/lib/constants.ts). */
export function PaymentMethodSelect({ value, onChange, disabled }: { value: PaymentProviderKey; onChange: (v: PaymentProviderKey) => void; disabled?: boolean }) {
  const selected = PAYMENTMETHOD.find((m) => m.bank === value);
  return (
    <Select value={value} onValueChange={(v) => onChange(v as PaymentProviderKey)} disabled={disabled}>
      <SelectTrigger className="w-full">
        <span className="flex items-center gap-2">
          {selected && <Image src={selected.logo} alt="" width={20} height={20} className="rounded object-contain" unoptimized />}
          <SelectValue placeholder="Choose a bank" />
        </span>
      </SelectTrigger>
      <SelectContent>
        {PAYMENTMETHOD.map((m) => (
          <SelectItem key={m.bank} value={m.bank} disabled={!m.isActive}>
            <span className="flex items-center gap-2">
              <Image src={m.logo} alt="" width={20} height={20} className="rounded object-contain" unoptimized />
              {m.label}{!m.isActive && <span className="text-xs text-muted-foreground">(coming soon)</span>}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
