import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <span className="text-gradient font-display text-7xl font-bold">404</span>
      <h1 className="font-display text-2xl font-semibold">Sayfa bulunamadı</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Aradığınız sayfa taşınmış veya hiç var olmamış olabilir.
      </p>
      <Button asChild className="mt-2">
        <Link href="/">Ana Sayfaya Dön</Link>
      </Button>
    </div>
  );
}
