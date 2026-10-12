const fs=require('fs'),path=require('path');
const R=(p)=>path.join(__dirname,'..',p);
function edit(file, fn){
  const f=R(file);
  let c=fs.readFileSync(f,'utf8');
  const n=fn(c);
  if(n&&n!==c){fs.writeFileSync(f,n);console.log('OK '+file);}else console.log('SKIP '+file);
}
edit('app/admin/settings/page.tsx',(c)=>{
  if(!c.includes('next-intl')) c=c.replace('import { useCurrentUser } from "@/hooks/use-current-user";','import { useCurrentUser } from "@/hooks/use-current-user";\nimport { useTranslations } from "next-intl";');
  if(!c.includes('const t = useTranslations')) c=c.replace('const AdminSettingsPage = () => {','const AdminSettingsPage = () => {\n  const t = useTranslations("settings.settings");\n  const tAdmin = useTranslations("admin.settings_page");');
  c=c.replace('<CardTitle>Admin Account Settings</CardTitle>','<CardTitle>{tAdmin("title")}</CardTitle>');
  c=c.replace('Manage your admin password and security options.','{tAdmin("desc")}');
  c=c.replace('<FormLabel>Current Password</FormLabel>','<FormLabel>{t("current_password")}</FormLabel>');
  c=c.replace('placeholder="Enter current password"','placeholder={t("current_password_placeholder")}');
  c=c.replace('Required to change your password','{t("current_password_desc")}');
  c=c.replace('<FormLabel>New Password</FormLabel>','<FormLabel>{t("new_password")}</FormLabel>');
  c=c.replace('placeholder="Enter new password"','placeholder={t("new_password_placeholder")}');
  c=c.replace('Leave blank to keep current password','{t("new_password_desc")}');
  c=c.replace('setError("Something went wrong!")','setError(t("something_went_wrong"))');
  c=c.replace(/>\s*Save Changes\s*</,'>{t("save_changes")}<');
  c=c.replace(/>Danger Zone</,'>{t("danger_zone")}<').replace(/>Delete your account permanently</,'>{t("danger_zone_desc")}<');
  c=c.replace(/Once you delete your account, there is no going back\. Please be\s+certain\./,'{t("delete_warning")}');
  c=c.replace('"Are you sure you want to delete your account? This action cannot be undone."','t("delete_confirm")');
  c=c.replace('"Delete account functionality will be implemented"','t("delete_pending_feature")');
  c=c.replace(/>\s*Delete Account\s*</,'>{t("delete_account")}<');
  return c;
});
console.log('done-batch2b');
