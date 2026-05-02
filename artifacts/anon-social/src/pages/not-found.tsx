import { Link } from "wouter";
import { Ghost, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col min-h-screen bg-black text-white items-center justify-center p-4 text-center w-full">
      <div className="glass-panel p-12 flex flex-col items-center max-w-md w-full relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-primary/20 blur-[60px] rounded-full pointer-events-none" />
        
        <Ghost className="w-16 h-16 text-primary mb-6 animate-pulse" />
        
        <h1 className="text-4xl font-bold mb-4 font-mono">404</h1>
        
        <p className="text-xl font-medium mb-2">Lost in the void</p>
        <p className="text-muted-foreground mb-8">
          The thought you are looking for has evaporated.
        </p>
        
        <Link href="/">
          <Button className="rounded-full px-6 gap-2" variant="outline">
            <ArrowLeft className="w-4 h-4" />
            Return Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
