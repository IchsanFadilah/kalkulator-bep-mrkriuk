import { APP_NAME } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 py-5 dark:border-slate-800">
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-1 px-4 text-center text-xs text-slate-500 sm:flex-row sm:text-left sm:px-6 dark:text-slate-400">
        <span>
          © {new Date().getFullYear()} {APP_NAME}
        </span>
        <span className="text-slate-400">
          Estimasi BEP · by Muhamad Ichsan Fadilah &copy; All Rights Reserved
        </span>
      </div>
    </footer>
  );
}
