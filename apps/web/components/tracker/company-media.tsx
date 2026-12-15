import { Building2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ItemMedia } from "@/components/ui/item";

export function CompanyMedia({ website }: { website: string | null }) {
  const favicon = website ? new URL("/favicon.ico", new URL(website).origin).href : null;
  return (
    <ItemMedia aria-hidden="true" className="group-has-data-[slot=item-description]/item:translate-y-0 group-has-data-[slot=item-description]/item:self-center">
      <Avatar key={favicon} size="lg" className="overflow-hidden rounded-lg ring-[1.5px] ring-border after:hidden">
        {favicon && <AvatarImage src={favicon} alt="" referrerPolicy="no-referrer" className="rounded-none object-contain p-2" />}
        <AvatarFallback className="rounded-none"><Building2 data-slot="company-fallback-icon" className="size-5" /></AvatarFallback>
      </Avatar>
    </ItemMedia>
  );
}
