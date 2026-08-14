import {Button, Textarea} from "@mantine/core";
import {z} from "zod";
import {schemaResolver, useForm} from "@mantine/form";
import type {CreateJobRequest} from "@/types/api-schema";
import type {Messages} from '@/i18n/config';


export default function CreateJobForm({messages, onSubmit}: {
    messages: Messages;
    onSubmit: (data: CreateJobRequest) => Promise<void>;
}) {
    const formatUrls = (arr: string[]) => arr.map((val) => val.trim()).filter((value) => !!value)

    const schema = z.object({
        urlsRaw: z.string()
            .transform((value) =>
                formatUrls(value.split('\n'))
            )
            .pipe(
                z.array(
                    z.url(messages.testAssignment.urlsError)
                ).min(1)
            )
    })

    const form = useForm({
        mode: 'uncontrolled',
        validateInputOnChange: true,
        initialValues: {
            urlsRaw: ''
        },
        validate: schemaResolver(schema, {sync: true})
    })


    const handleSubmit = (value: {urlsRaw: string}) => {
        const urlsArr = formatUrls(value.urlsRaw.split(/\r?\n/))
        onSubmit({urls: urlsArr})
    }

    return (
        <form className="flex flex-col gap-3" onSubmit={form.onSubmit(handleSubmit)}>
            <Textarea
                minRows={7}
                autosize
                label={messages.testAssignment.urlsLabel}
                key={form.key('urlsRaw')}
                placeholder={"https://google.com\nhttps://amazon.com"} {...form.getInputProps('urlsRaw')}/>

            <Button type="submit">{messages.testAssignment.create}</Button>
        </form>
    )
}
