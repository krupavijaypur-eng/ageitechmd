
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Leaf, LineChart, FileText, Tractor, Bot, Bug } from "lucide-react";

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
  { name: "Dashboard", href: "/dashboard", icon: LayoutGrid },
  { name: "Recommendations", href: "/dashboard/recommendations", icon: Leaf },
  { name: "Market Prices", href: "/dashboard/market", icon: LineChart },
  { name: "Diagnosis", href: "/dashboard/diagnosis", icon: Bug },
  { name: "Business Proposal", href: "/dashboard/proposal", icon: FileText },
  { name: "My Farm", href: "/dashboard/farm", icon: Tractor },
];

export function MainNav() {
  const pathname = usePathname();
  const { state } = useSidebar();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2 justify-center">
            <Bot className="h-8 w-8 text-primary" />
            {state === 'expanded' && <span className="text-lg font-semibold tracking-tight">AgriTech Business Model</span>}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {links.map((link) => {
            const isActive = pathname === link.href || (link.href !== "/dashboard" && pathname.startsWith(link.href));
            return (
              <SidebarMenuItem key={link.name}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={link.name}
                >
                  <Link href={link.href}>
                    <link.icon className="h-5 w-5" />
                    {state === 'expanded' && <span>{link.name}</span>}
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
          Powered by GenAI
        </p>}
      </SidebarFooter>
    </>
  );
}
