import { Shield, AlertTriangle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="font-display font-semibold text-foreground">FaydaVote</span>
          </div>
          
          <div className="flex items-start gap-2 text-center md:text-left max-w-lg">
            <AlertTriangle className="h-4 w-4 text-gold shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              <strong>Disclaimer:</strong> This is a student prototype for academic purposes only. 
              It is not affiliated with the Ethiopian government or the official Fayda National ID system.
            </p>
          </div>
        </div>
        
        <div className="ethiopia-stripe mt-6 rounded-full" />
        
        <p className="text-center text-xs text-muted-foreground mt-4">
          © 2024 FaydaVote Student Project. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
