import SheetSweep from "@/components/sheet-sweep";
import { FileSpreadsheet } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center h-16 px-6 border-b shrink-0 bg-card/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <FileSpreadsheet className="w-6 h-6 text-primary" />
          <h1 className="text-xl font-semibold font-headline text-foreground">
            SheetSweep
          </h1>
        </div>
      </header>
      <main className="flex-1">
        <SheetSweep />
      </main>
    </div>
  );
}
