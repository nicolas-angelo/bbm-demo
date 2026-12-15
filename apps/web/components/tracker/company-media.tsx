import { Building2 } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ItemMedia } from "@/components/ui/item";

export function CompanyMedia({ website }: { website: string | null }) {
  const favicon = website ? new URL("/favicon.ico", new URL(website).origin).href : null;
  return (
    <ItemMedia aria-hidden="true">
      <Avatar key={favicon} size="lg">
        {favicon && <AvatarImage src={favicon} alt="" referrerPolicy="no-referrer" className="object-contain p-2" />}
        <AvatarFallback><Building2 data-slot="company-fallback-icon" className="size-5" /></AvatarFallback>
      </Avatar>
    </ItemMedia>
  );
}
