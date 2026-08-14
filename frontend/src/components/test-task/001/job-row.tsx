import {JobListItem} from "@/types/api-schema";
import {useAppStore} from "@/hooks/use-app-store";
import {useApiClient} from "@/hooks/use-api-client";
import {Modal, Progress} from "@mantine/core";
import {useDisclosure} from "@mantine/hooks";
import {useState} from "react";
import type {Messages} from '@/i18n/config';


export default function JobRow({job, messages}: { job: JobListItem; messages: Messages }) {
    const client = useApiClient()

    const formatDate = (date: string): string => {
        const obj = new Date(date)
        return obj.toLocaleString()
    }

    const {
        activeJob,
        setActiveJob,
        updateJob,
        deleteJob
    } = useAppStore((state) => state)

    const [opened, {open, close}] = useDisclosure(false)
    const [jobToDelete, setJobToDelete] = useState<JobListItem | null>(null)

    const isActive = (id: number): boolean => {
        return Boolean(activeJob && activeJob.id === id)
    }

    const loadFull = async (id: number) => {
        const item = await client.getFullJob(id)

        setActiveJob(item)
        updateJob(item)
    }


    const handleDeleteJob = async (job: JobListItem) => {

        setJobToDelete(job)
        open()
    }

    const confirmDelete = async () => {
        if (!jobToDelete) return

        await client.deleteJob(jobToDelete.id)
        deleteJob(jobToDelete)
    }

    const onModalClose = () => {
        setJobToDelete(null)
        close()
    }

    return (
        <div className="w-full flex flex-wrap gap-2 bg-slate-500 px-4 py-3">

            <Modal opened={opened} onClose={onModalClose} title={messages.testAssignment.deleteTitle}>
                <p className="text-danger">{messages.testAssignment.deleteConfirmation}</p>

                <button className="button bg-red-300" onClick={confirmDelete}>{messages.testAssignment.delete}</button>
                <button className="button bg-gray-300" onClick={onModalClose}>{messages.testAssignment.cancel}</button>
            </Modal>

            <div className="flex w-full gap-4">
                <span className={isActive(job.id) ? 'animate-ping rounded-full bg-amber-300 w-[10px] h-[10px] mt-1.5' : ''}/>
                <span>ID#{job.id}</span>
            </div>
            <div className="flex w-full gap-3 justify-between">
                <div className="flex flex-grow justify-evenly">
                    <div className="flex flex-col gap-2">
                        <span>{messages.testAssignment.status}: <u>{job.status}</u></span>
                        <span className="flex-auto">{messages.testAssignment.urlsTotal}: {job.urlsTotal}</span>
                    </div>
                    <div className="flex flex-col gap-2">
                        <span className="flex-auto">{messages.testAssignment.completed}: {job.urlsCompleted}</span>
                        <span className="flex-auto">{messages.testAssignment.failed}: {job.urlsFailed}</span>
                    </div>
                </div>

                <div className="flex justify-end gap-1">
                    {(activeJob == null || activeJob.id !== job.id) &&
                        <button className="button-primary p-2 cursor-pointer"
                                onClick={() => loadFull(job.id)}
                        >{messages.testAssignment.select}
                        </button>
                    }
                    <button className="button bg-red-300 p-2 cursor-pointer"
                            onClick={() => handleDeleteJob(job)}
                    >{messages.testAssignment.delete}
                    </button>
                </div>
            </div>

            <div className="w-full pt-2">
                <Progress value={job.urlsCompleted / job.urlsTotal * 100}></Progress>
            </div>

            <div className="w-full">
                <small className="flex-auto">{messages.testAssignment.createdAt}: {formatDate(job.createdAt)}</small>
            </div>

            <div className={`
                                        w-full grid transition-all duration-700 ease-out overflow-hidden p-3
                                        ${activeJob && activeJob.id === job.id
                ? 'max-h-[100vh] opacity-100 overflow-scroll'
                : 'max-h-[0px] opacity-0'}
                                    `}
            >
                {activeJob && activeJob.id === job.id && (
                    <table>
                        <thead><tr>
                            <th>{messages.testAssignment.url}</th>
                            <th>{messages.testAssignment.status}</th>
                            <th>{messages.testAssignment.httpCode}</th>
                            <th>{messages.testAssignment.response}</th>
                        </tr></thead>
                        <tbody>{activeJob.urls.map((url) => (
                            <tr className="mt-3 py-2" key={url.id}>
                                <td>
                                    <span className="max-w-[100px] max-h-[20px] overflow-x-scroll">
                                        {url.url}
                                    </span>
                                </td>
                                <td className="text-center">{url.status}</td>
                                <td className="text-center">{url.httpCode}</td>
                                <td>
                                    <input className="w-full" type="text" value={url.responseBody ?? ''} readOnly/>
                                </td>
                            </tr>
                        ))}</tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
