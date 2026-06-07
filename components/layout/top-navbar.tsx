"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  Sun,
  Moon,
  Radio,
  LayoutDashboard,
  Package,
  ShoppingCart,
  TrendingUp,
  FileText,
  Settings,
  LogOut,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { signOut } from "@/actions/auth-actions";
import { cn } from "@/lib/utils";

const navItems = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Produk", href: "/products", icon: Package },
  { title: "Penjualan", href: "/sales", icon: ShoppingCart },
  { title: "Forecasting", href: "/forecasting", icon: TrendingUp },
  { title: "Laporan", href: "/reports", icon: FileText },
  { title: "Pengaturan", href: "/settings", icon: Settings },
];

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/products": "Manajemen Produk",
  "/sales": "Data Penjualan",
  "/forecasting": "Forecasting",
  "/reports": "Laporan",
  "/settings": "Pengaturan",
};

export function TopNavbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  // Get page title from current path
  const pageTitle =
    Object.entries(pageTitles).find(([path]) =>
      pathname.startsWith(path)
    )?.[1] || "Dashboard";

  return (
    <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4 lg:px-6">
      {/* Left: Mobile menu + Page title */}
      <div className="flex items-center gap-3">
        {/* Mobile menu */}
        <Sheet>
          <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="w-5 h-5" />
                  <span className="sr-only">Menu</span>
                </Button>
              }
            />
          <SheetContent side="left" className="w-[280px] p-0 bg-sidebar text-sidebar-foreground">
            <SheetTitle className="sr-only">Navigasi</SheetTitle>
            {/* Mobile sidebar content */}
            <div className="flex items-center gap-3 h-16 px-4 border-b border-sidebar-border">
              <div className="w-9 h-9 rounded-xl bg-sidebar-primary flex items-center justify-center">
                <Radio className="w-5 h-5 text-sidebar-primary-foreground" />
              </div>
              <div>
                <h1 className="font-bold text-sm">HT Forecasting</h1>
                <p className="text-[11px] text-sidebar-foreground/60">
                  Sales Analytics
                </p>
              </div>
            </div>

            <nav className="py-4 px-3 space-y-1">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-sidebar-border">
              <form action={signOut}>
                <Button
                  type="submit"
                  variant="ghost"
                  className="w-full justify-start gap-3 px-3 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Keluar</span>
                </Button>
              </form>
            </div>
          </SheetContent>
        </Sheet>

        <div>
          <h2 className="text-lg font-semibold tracking-tight">{pageTitle}</h2>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="text-muted-foreground hover:text-foreground"
        >
          <Sun className="w-5 h-5 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute w-5 h-5 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>
    </header>
  );
}
