import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/icons/logo";
import { Button } from "@/components/ui/button";
import { Download, Loader2, Play } from "lucide-react";

interface HeaderProps {
  onRunAnalysis: () => void;
  onDownload: () => void;
  isLoading: boolean;
  hasFixes: boolean;
}

export function Header({ onRunAnalysis, onDownload, isLoading, hasFixes }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center px-4">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Logo className="h-6 w-6 text-primary" />
            <span className="font-bold font-headline text-lg">
              JavaCodeFix
            </span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <Button onClick={onDownload} variant="outline" disabled={!hasFixes}>
            <Download className="mr-2" />
            Download
          </Button>
          <Button
            onClick={onRunAnalysis}
            disabled={isLoading}
            className="glowing-btn transition-shadow"
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Play className="mr-2 h-5 w-5" />
            )}
            Run Analysis
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
