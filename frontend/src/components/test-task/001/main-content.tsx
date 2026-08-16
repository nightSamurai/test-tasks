'use client';

import {useEffect} from "react";
import {useApiClient} from "@/hooks/use-api-client";
import {useAppStore} from "@/hooks/use-app-store";
import {CreateJobRequest, JobStatus} from "@/types/api-schema";
import JobRow from "@/components/test-task/001/job-row";
import Link from "next/link";
import {ArrowIcon} from "@/components/ui/ArrowIcon";
import {Image, Modal} from "@mantine/core";
import {useDisclosure} from "@mantine/hooks";
import CreateJobForm from "@/components/test-task/001/create-job-form";
import type {Locale, Messages} from '@/i18n/config';
import emptyImg from '@/assets/empty.png'

export default function MainContent({locale, messages}: {locale: Locale; messages: Messages}) {
    const {
        jobs,
        hasMore,
        setJobs,
        updatePaginationMeta,
        addJobs,
        jobsPagination,
        activeJob,
        setActiveJob,
        appendJob,
        updateJob
    } = useAppStore((state) => state)

    const client = useApiClient()

    const [opened, {open, close}] = useDisclosure(false)

    useEffect(() => {
        setJobs([])
        // client.getJobsList().then((res) => {
        //     setJobs(res.data)
        //     updatePaginationMeta(res.meta)
        // })
    }, [client, setJobs, updatePaginationMeta])

    const loadMore = () => {
        client.getJobsList(jobsPagination.page + 1, jobsPagination.limit).then((res) => {
            addJobs(res.data)
            updatePaginationMeta(res.meta)
        })
    }

    useEffect(() => {
        if (!activeJob || [JobStatus.completed.toString(), JobStatus.failed.toString()].includes(activeJob.status)) {
            return
        }

        const interval = setInterval(async () => {
            try {
                const item = await client.getFullJob(activeJob.id)

                if (!item) {
                    clearInterval(interval)
                    setActiveJob(null)
                    return
                }

                setActiveJob(item)
                updateJob(item)
                if ([JobStatus.completed.toString(), JobStatus.failed.toString()].includes(item.status)) {
                    clearInterval(interval)
                }
            } catch {
                clearInterval(interval)
                setActiveJob(null)
                return
            }
        }, 3000)

        return () => {
            clearInterval(interval)
        }
    }, [activeJob, client, setActiveJob, updateJob]);

    const createNewJob = async (data: CreateJobRequest) => {
        const newJob = await client.createNewJob(data)

        const newJobEntity = await client.getFullJob(newJob.jobId)

        appendJob(newJobEntity)
        setActiveJob(newJobEntity)
        close()
    }

    return (
        <main className="empty-assignment">

            <Modal opened={opened} onClose={close} centered title={messages.testAssignment.createTitle}>
                <CreateJobForm messages={messages} onSubmit={createNewJob}/>
            </Modal>

            {/*<div className="empty-assignment-grid" aria-hidden="true"/>*/}
            <div className="empty-assignment-header">
                <p className="technical-label">{messages.testAssignment.label} / 001</p>
                <Link href={`/${locale}`}><span className="back-arrow"><ArrowIcon/></span>{messages.testAssignment.back}
                </Link>
            </div>

            {jobs ? (
                <div className="container flex w-full items-center flex-col">
                    <div className="w-3/4 flex justify-end pt-6">
                        <button className="button bg-gray-500 cursor-pointer py-3 px-4 rounded hover:bg-gray-800" onClick={open}>{messages.testAssignment.create}</button>
                    </div>

                    <div className="flex flex-col w-3/4 items-center self-center gap-3 pt-8">

                        {jobs.length === 0 && (
                            <div className="w-1/2 flex items-center flex-col">
                                <Image src={emptyImg.src} />
                                <span className="w-full text-center md:text-right py-5 text-slate-400">No results</span>
                            </div>
                        )}

                        {jobs.map((item) => (
                            <JobRow job={item} messages={messages} key={item.id}/>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="empty-marker" aria-label={messages.testAssignment.empty}><span>{messages.testAssignment.empty}</span><i/></div>
            )}


            {hasMore() && (
                <div className="w-full flex justify-center container py-4">
                    <button className="button bg-cyan-700 cursor-pointer" onClick={loadMore}>{messages.testAssignment.loadMore}</button>
                </div>
            )}
        </main>
    )
}
