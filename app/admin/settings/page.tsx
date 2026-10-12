"use client";

import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition, useState } from "react";
import { useSession } from "next-auth/react";

import { SettingsSchema } from "@/schemas";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { settings } from "@/actions/settings";
import {
  Form,
  FormField,
  FormControl,
  FormItem,
  FormLabel,
  FormDescription,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useTranslations } from "next-intl";
import { FormError } from "@/components/form-error";
import { FormSuccess } from "@/components/form-success";

const AdminSettingsPage = () => {
  const t = useTranslations("settings.settings");
  const tAdmin = useTranslations("admin.settings_page");
  const user = useCurrentUser();

  const [error, setError] = useState<string | undefined>();
  const [success, setSuccess] = useState<string | undefined>();
  const { update } = useSession();
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof SettingsSchema>>({
    resolver: zodResolver(SettingsSchema),
    defaultValues: {
      password: undefined,
      newPassword: undefined,
    },
  });

  const onSubmit = (values: z.infer<typeof SettingsSchema>) => {
    startTransition(() => {
      settings(values)
        .then((data) => {
          if (data.error) {
            setError(data.error);
          }

          if (data.success) {
            update();
            setSuccess(data.success);
          }
        })
        .catch(() => setError(t("something_went_wrong")));
    });
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{tAdmin("title")}</CardTitle>
          <CardDescription>
            {tAdmin("desc")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
              {user?.isOAuth === false && (
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("current_password")}</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder={t("current_password_placeholder")}
                            type="password"
                            disabled={isPending}
                          />
                        </FormControl>
                        <FormDescription>
                          {t("current_password_desc")}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="newPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("new_password")}</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder={t("new_password_placeholder")}
                            type="password"
                            disabled={isPending}
                          />
                        </FormControl>
                        <FormDescription>
                          {t("new_password_desc")}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              <FormError message={error} />
              <FormSuccess message={success} />
              <Button disabled={isPending} type="submit">{t("save_changes")}</Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-red-600">{t("danger_zone")}</CardTitle>
          <CardDescription>{t("danger_zone_desc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {t("delete_warning")}
            </p>
            <Button
              variant="destructive"
              onClick={() => {
                if (
                  confirm(
                    t("delete_confirm"),
                  )
                ) {
                  alert(t("delete_pending_feature"));
                }
              }}
            >{t("delete_account")}</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminSettingsPage;
