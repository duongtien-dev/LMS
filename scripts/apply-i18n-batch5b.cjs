const fs=require('fs'),path=require('path');
function R(p){return path.join(__dirname,'..',p);}
function edit(f,fn){const p=R(f);let c=fs.readFileSync(p,'utf8');const n=fn(c);if(n!==c){fs.writeFileSync(p,n);console.log('OK '+f);}else console.log('SKIP '+f);}
edit('app/(dashboard)/(routes)/teacher/courses/[courseId]/assignments/_components/assignment-verification.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { useRouter } from "next/navigation";','import { useRouter } from "next/navigation";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('export const AssignmentVerification = ({ assignment }: AssignmentVerificationProps) => {','export const AssignmentVerification = ({ assignment }: AssignmentVerificationProps) => {\n  const t = useTranslations("teacher.assignment_verify");\n  const tStatus = useTranslations("teacher.assignment_status");');
  c=c.replace('? "Assignment verified and visible to students"','? t("verified_toast")');
  c=c.replace(': "Assignment rejected and hidden from students"',': t("rejected_toast")');
  c=c.replace('toast.error("Something went wrong")','toast.error(t("failed"))');
  c=c.replace(/>\s*Verified\s*</,'>{tStatus("verified")}<');
  c=c.replace(/>\s*Rejected\s*</,'>{tStatus("rejected")}<');
  c=c.replace(/>\s*Pending Review\s*</,'>{tStatus("pending_review")}<');
  c=c.replace('Due: {new Date(assignment.dueDate).toLocaleDateString()}','{tStatus("due")}: {new Date(assignment.dueDate).toLocaleDateString()}');
  c=c.replace('{assignment._count.submissions} submissions','{assignment._count.submissions} {tStatus("submissions")}');
  c=c.replace('>Assignment Verification Required<','>{t("required_title")}<');
  c=c.replace('This assignment is pending your review. Students cannot see it until you verify it.','{t("required_desc")}');
  c=c.replace('Verification Notes (Optional)','{t("notes_label")}');
  c=c.replace('placeholder="Add any notes about this assignment verification..."','placeholder={t("notes_placeholder")}');
  c=c.replace(/>\s*Verify & Publish\s*</,'>{t("verify_publish")}<');
  c=c.replace(/>\s*Reject\s*</,'>{t("reject")}<');
  c=c.replace('>Assignment Verified<','>{t("verified_title")}<');
  c=c.replace(/Verified on \{new Date\(assignment\.verifiedAt\)\.toLocaleDateString\(\)\} - Visible to students/,'{t("verified_desc", { date: new Date(assignment.verifiedAt).toLocaleDateString() })}');
  c=c.replace(/>Notes:</,'>{t("notes")}:<');
  c=c.replace('>Assignment Rejected<','>{t("rejected_title")}<');
  c=c.replace('This assignment has been rejected and is not visible to students.','{t("rejected_desc")}');
  c=c.replace(/>Rejection Notes:</,'>{t("rejection_notes")}:<');
  c=c.replace(/>\s*Re-verify Assignment\s*</,'>{t("reverify")}<');
  c=c.replace(/>Student Submissions</,'>{t("submissions_title")}<');
  c=c.replace(/>Loading submissions\.\.\.</,'>{t("loading_submissions")}<');
  return c;
});
console.log('done-batch5b');
