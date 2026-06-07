import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings as SettingsIcon, User, Shield } from "lucide-react";

export const metadata = { title: "Pengaturan" };

export default function SettingsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pengaturan</h1>
        <p className="text-sm text-muted-foreground mt-1">Kelola profil dan pengaturan sistem</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        <Card className="border border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Profil
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Kelola informasi profil Anda termasuk nama, email, dan foto profil.
              Fitur ini memerlukan koneksi ke Supabase.
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Keamanan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Ubah password dan atur preferensi keamanan akun Anda.
              Fitur ini memerlukan koneksi ke Supabase.
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border/50 shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <SettingsIcon className="w-5 h-5 text-primary" />
              Sistem
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Versi Aplikasi</span>
                <span className="font-mono">1.0.0</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Framework</span>
                <span className="font-mono">Next.js 15</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Database</span>
                <span className="font-mono">PostgreSQL (Supabase)</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Algoritma Forecasting</span>
                <span className="font-mono">ARIMA</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
