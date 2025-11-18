
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Leaf, LineChart, FileText, Tractor, Bot, Bug } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation.tsx";

import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

const links = [
  { nameKey: "nav.dashboard", href: "/dashboard", icon: LayoutGrid },
  { nameKey: "nav.recommendations", href: "/dashboard/recommendations", icon: Leaf },
  { nameKey: "nav.marketPrices", href: "/dashboard/market", icon: LineChart },
  { nameKey: "nav.diagnosis", href: "/dashboard/diagnosis", icon: Bug },
  { nameKey: "nav.businessProposal", href: "/dashboard/proposal", icon: FileText },
  { nameKey: "nav.myFarm", href: "/dashboard/farm", icon: Tractor },
];

export function MainNav() {
  const pathname = usePathname();
  const { state } = useSidebar();
  const { t } = useTranslation();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2 justify-center">
            <Bot className="h-8 w-8 text-primary" />
            {state === 'expanded' && <span className="text-lg font-semibold tracking-tight">{t('appName')}</span>}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {links.map((link) => {
            const isActive = pathname === link.href || (link.href !== "/dashboard" && pathname.startsWith(link.href));
            const name = t(link.nameKey);
            return (
              <SidebarMenuItem key={name}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={name}
                >
                  <Link href={link.href}>
                    <link.icon className="h-5 w-5" />
                    {state === 'expanded' && <span>{name}</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="mt-auto">
        <Separator className="my-2" />
        {state === 'expanded' && <p className="px-4 text-xs text-muted-foreground">
          {t('poweredBy')}
        </p>}
      </SidebarFooter>
    </>
  );
}
