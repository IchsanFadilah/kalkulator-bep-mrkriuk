import { PublicCalculator } from "@/components/calculator/PublicCalculator";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
          Kalkulator Estimasi BEP{" "}
        </h1>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
          Mr Kriuk Fried Chicken
        </h1>
        <hr className="my-2 border-slate-200 dark:border-slate-700" />
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
          Hitung break-even point, gross profit, dan nett profit dari penjualan
          Ayam, Nasi, dan Add On.
        </p>
      </header>

      <PublicCalculator />
    </div>
  );
}
