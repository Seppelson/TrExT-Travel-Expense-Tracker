"use client"

import { useTranslations } from "next-intl"
import { CURRENCIES } from "@/lib/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function CurrencySelect({
  name,
  defaultValue,
  value,
  onValueChange,
}: {
  name?: string
  defaultValue?: string
  value?: string
  onValueChange?: (v: string) => void
}) {
  const t = useTranslations("CurrencySelect")

  return (
    <Select
      name={name}
      defaultValue={defaultValue}
      value={value}
      onValueChange={(v) => v && onValueChange?.(v)}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={t("placeholder")} />
      </SelectTrigger>
      <SelectContent>
        {CURRENCIES.map((c) => (
          <SelectItem key={c} value={c}>
            {c}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
