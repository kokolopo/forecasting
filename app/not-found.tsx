import Link from "next/link";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="text-8xl font-bold text-primary/20">404</div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Halaman Tidak Ditemukan</h2>
          <p className="text-muted-foreground">
            Halaman yang Anda cari tidak ada atau telah dipindahkan.
          </p>
        </div>
        <Link href="/dashboard">
          <Button className="gap-2">
            <Home className="w-4 h-4" />
            Kembali ke Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
