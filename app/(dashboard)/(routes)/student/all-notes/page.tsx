import React from "react";
import { getTranslations } from "next-intl/server";

const AllNotesPage = async () => {
	const t = await getTranslations("dashboard.student_all_notes");

	return (
		<div className="p-6">
			<h1 className="text-2xl font-semibold">{t("title")}</h1>
			<p className="text-sm text-muted-foreground mt-2">{t("no_notes")}</p>
		</div>
	);
};

export default AllNotesPage;
