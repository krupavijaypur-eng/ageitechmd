
"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation.tsx";
import { Languages } from "lucide-react";

export function LanguageSwitcher() {
  const { language, setLanguage } = useTranslation();

  return (
    <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
                <Languages className="h-5 w-5" />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setLanguage('en')} disabled={language === 'en'}>English</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('kn')} disabled={language === 'kn'}>ಕನ್ನಡ</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('hi')} disabled={language === 'hi'}>हिंदी</DropdownMenuItem>
        </DropdownMenuContent>
    </DropdownMenu>
  );
}
