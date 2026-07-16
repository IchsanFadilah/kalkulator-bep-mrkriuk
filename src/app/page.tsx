import Image from "next/image";
import { PublicCalculator } from "@/components/calculator/PublicCalculator";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <header>
        <div className="ps-6 gap-x-4 flex">
          <Image src="/logo.svg" alt="Logo Mr Kriuk" width={100} height={100} />
          <div className="flex flex-col gap-1">
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-3xl">
              Kalkulator Estimasi BEP{" "}
            </h1>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-3xl">
              Mr Kriuk Fried Chicken
            </h1>
          </div>
        </div>
      </header>

      <PublicCalculator />
    </div>
  );
}
