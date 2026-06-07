"use client";

import { useState } from "react";
import Link from "next/link";
import { Radio, Loader2, ArrowLeft } from "lucide-react";
import { forgotPassword } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    try {
      const result = await forgotPassword(formData);
      if (result?.error) {
        toast.error(result.error);
      } else if (result?.success) {
        setSent(true);
        toast.success(result.success);
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="animate-fade-in">
      <Card className="border-0 shadow-2xl shadow-primary/10 backdrop-blur-sm bg-card/95">
        <CardHeader className="text-center space-y-3 pb-2">
          <div className="mx-auto w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
            <Radio className="w-7 h-7 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Reset Password
          </CardTitle>
          <CardDescription>
            {sent
              ? "Link reset password telah dikirim ke email Anda"
              : "Masukkan email Anda untuk menerima link reset password"}
          </CardDescription>
        </CardHeader>

        {!sent && (
          <form action={handleSubmit}>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="admin@example.com"
                  required
                  disabled={isLoading}
                  className="h-11"
                />
              </div>
            </CardContent>

            <CardFooter className="flex-col gap-4">
              <Button
                type="submit"
                className="w-full h-11 text-base font-semibold"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Mengirim...
                  </>
                ) : (
                  "Kirim Link Reset"
                )}
              </Button>
            </CardFooter>
          </form>
        )}

        <div className="p-6 pt-0 text-center">
          <Link
            href="/login"
            className="inline-flex items-center text-sm text-primary hover:text-primary/80 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Kembali ke halaman login
          </Link>
        </div>
      </Card>
    </div>
  );
}
