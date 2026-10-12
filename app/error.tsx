"use client";
import { useEffect } from "react";
import { useTranslations } from "next-intl";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("common.error_page");
  useEffect(() => {
    // Log to console for visibility in Vercel/production
    console.error("App error boundary:", {
      message: error.message,
      stack: error.stack,
    });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center p-6 bg-slate-50">
      <div className="max-w-md space-y-4 text-center bg-white p-8 rounded-xl shadow-lg">
        <h1 className="text-2xl font-semibold text-gray-900">{t("title")}</h1>
        <p className="text-sm text-gray-600">
          {t("desc")}
        </p>
        {error.message && (
          <div className="text-xs text-red-500 break-words bg-red-50 p-3 rounded">
            {error.message}
          </div>
        )}
        <button
          onClick={() => reset()}
          className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition-colors font-medium text-sm"
        >{t("retry")}</button>
      </div>
    </div>
  );
}

