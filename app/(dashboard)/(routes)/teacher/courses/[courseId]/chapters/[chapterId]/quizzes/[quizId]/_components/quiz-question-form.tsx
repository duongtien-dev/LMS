// components/QuizQuestionsForm.tsx

"use client";

import * as z from "zod";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Pencil } from "lucide-react";
import ChapterQuestionsList from "./quiz-question-list-form";
import AiQuestionGenerator from "@/components/ai/ai-question-generator";

enum QuestionType {
    NORMAL = "NORMAL",
    MCQ = "MCQ",
}

const formSchema = z.object({
    questions: z.array(
        z.object({
            text: z.string().min(1),
            type: z.nativeEnum(QuestionType),
            option1: z.string().optional(),
            option2: z.string().optional(),
            option3: z.string().optional(),
            option4: z.string().optional(),
            answer: z.string().optional(),
        })
    ),
});

interface QuizQuestionsFormProps {
    initialData: any;
    courseId: string;
    chapterId: string;
    quizId: string;
}

export const QuizQuestionsForm = ({
    initialData,
    courseId,
    chapterId,
    quizId,
}: QuizQuestionsFormProps) => {
  const t = useTranslations("teacher.course_forms");
    const router = useRouter();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            questions: Array.isArray(initialData)
                ? initialData.map((q: any) => ({
                    text: q?.text ?? "",
                    type: q?.type ?? QuestionType.NORMAL,
                    option1: q?.option1 ?? "",
                    option2: q?.option2 ?? "",
                    option3: q?.option3 ?? "",
                    option4: q?.option4 ?? "",
                    answer: q?.answer ?? "",
                }))
                : [],
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "questions",
    });

    const { isSubmitting, isValid } = form.formState;

    const [isEditing, setIsEditing] = useState(false);

    const toggleEditing = () => {
        setIsEditing((prev) => !prev);
    };

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            await axios.patch(
                `/api/courses/${courseId}/chapters/${chapterId}/quizzes/${quizId}/questions`,
                values
            );
            toast.success(t("save"));
            toggleEditing();
            router.refresh();
        } catch {
            toast.error(t("something_went_wrong"));
        }
    };

    const onCancel = () => {
        form.reset({ questions: initialData });
        toggleEditing();
    };

    return (
        <div className="mt-6 border bg-slate-100 rounded-md p-4">
            <div className="font-medium flex items-center justify-between">
                Quiz Questions

                {!isEditing ? (
                    <Button variant="ghost" onClick={toggleEditing}>
                        <Pencil className="h-4 w-4 mr-2" />
                        {t("edit")}
                    </Button>
                ) : (
                    <Button variant="ghost" onClick={onCancel}>
                        Cancel
                    </Button>
                )}
            </div>
            {isEditing && (
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                        {fields.map((field, index) => (
                            <div key={field.id} className="border p-4 rounded-md space-y-4">
                                <FormField
                                    control={form.control}
                                    name={`questions.${index}.text`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <Input
                                                    disabled={isSubmitting}
                                                    placeholder={t("chapters_placeholder")}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`questions.${index}.type`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <Select
                                                    value={field.value}
                                                    onValueChange={(value) =>
                                                        form.setValue(
                                                            `questions.${index}.type`,
                                                            value as any
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger className="w-[180px]">
                                                        <SelectValue placeholder={t("chapters_placeholder")} />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectGroup>
                                                            <SelectLabel>Type</SelectLabel>
                                                            <SelectItem value={QuestionType.NORMAL}>
                                                                Normal
                                                            </SelectItem>
                                                            <SelectItem value={QuestionType.MCQ}>
                                                                Multiple Choice
                                                            </SelectItem>
                                                        </SelectGroup>
                                                    </SelectContent>
                                                </Select>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                {form.watch(`questions.${index}.type`) === QuestionType.MCQ && (
                                    <>
                                        <FormField
                                            control={form.control}
                                            name={`questions.${index}.option1`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="Option 1"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`questions.${index}.option2`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="Option 2"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`questions.${index}.option3`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="Option 3"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`questions.${index}.option4`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="Option 4"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`questions.${index}.answer`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="Correct answer"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </>
                                )}
                                {form.watch(`questions.${index}.type`) === QuestionType.NORMAL && (
                                    <FormField
                                        control={form.control}
                                        name={`questions.${index}.answer`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <Input
                                                        placeholder="Correct answer"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                )}
                                <Button
                                    variant="ghost"
                                    type="button"
                                    onClick={() => remove(index)}
                                    disabled={isSubmitting}
                                >
                                    Remove question
                                </Button>
                            </div>
                        ))}
                        <div className="flex items-center gap-x-2">
                            <Button disabled={!isValid || isSubmitting} type="submit">{t("save")}</Button>
                            <Button type="button" variant="ghost" onClick={() => append({ text: "", type: QuestionType.NORMAL, option1: "", option2: "", option3: "", option4: "", answer: "" })}>
                                Add a question
                            </Button>
                            <AiQuestionGenerator
                                target="quiz"
                                courseId={courseId}
                                chapterId={chapterId}
                                quizId={quizId}
                                onInsert={(qs) =>
                                    qs.forEach((q) =>
                                        append({
                                            text: q.text ?? "",
                                            type: QuestionType.MCQ,
                                            option1: q.option1 ?? "",
                                            option2: q.option2 ?? "",
                                            option3: q.option3 ?? "",
                                            option4: q.option4 ?? "",
                                            answer: q.answer ?? "",
                                        }),
                                    )
                                }
                            />
                        </div>
                    </form>
                </Form>
            )}
            {!isEditing && (
                <div className="mt-4">
                     <ChapterQuestionsList items={initialData} onEdit={(id) => {}} />
                </div>
            )}
        </div>
    );
};

export default QuizQuestionsForm;
