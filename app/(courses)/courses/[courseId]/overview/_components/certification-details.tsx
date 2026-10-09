"use client";

import Link from "next/link";
import { Award, CheckCircle, Download, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";

interface CertificationDetailsProps {
  courseTitle: string;
  hasCertificate: boolean;
  courseId: string;
}

export const CertificationDetails = ({
  courseTitle,
  hasCertificate,
  courseId,
}: CertificationDetailsProps) => {
  const t = useTranslations("course.overview");
  if (!hasCertificate) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl shadow-lg p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-amber-500 rounded-lg">
          <Award className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {t("cert_title")}
          </h2>
          <p className="text-sm text-slate-600">
            {t("cert_subtitle")}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6 bg-white border-amber-200">
          <h3 className="font-semibold text-lg mb-4 text-slate-900">
            {t("cert_whats_included")}
          </h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-slate-700">
                {t("cert_inc_1")}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-slate-700">
                {t("cert_inc_2")}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-slate-700">
                {t("cert_inc_3")}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-slate-700">
                {t("cert_inc_4")}
              </span>
            </li>
          </ul>
        </Card>

        <Card className="p-6 bg-white border-amber-200">
          <h3 className="font-semibold text-lg mb-4 text-slate-900">
            {t("cert_how_to_earn")}
          </h3>
          <ol className="space-y-3 list-decimal list-inside text-slate-700">
            <li>{t("cert_step_1")}</li>
            <li>{t("cert_step_2")}</li>
            <li>{t("cert_step_3")}</li>
            <li>{t("cert_step_4")}</li>
          </ol>

          <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
            <Link
              href={`/courses/${courseId}/certificate`}
              className="block hover:bg-amber-100 rounded-md px-2 py-1 transition-colors"
            >
              <div className="flex items-center gap-2 mb-1">
                <Download className="w-4 h-4 text-amber-600" />
                <span className="font-semibold text-sm text-amber-900">
                  {t("cert_preview_title")}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {t("cert_preview_desc")}
              </p>
            </Link>
          </div>
        </Card>
      </div>

      <div className="mt-6 p-4 bg-white rounded-lg border-2 border-amber-300">
        <div className="flex items-start gap-3">
          <Share2 className="w-5 h-5 text-amber-600 mt-0.5" />
          <div>
            <h4 className="font-semibold text-slate-900 mb-1">
              {t("cert_share_title")}
            </h4>
            <p className="text-sm text-slate-600">
              {t("cert_share_desc")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
