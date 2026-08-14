import {create} from 'zustand'
import {JobFullItem, JobListItem, PaginationMeta} from "@/types/api-schema";

export type AppStore = {
    jobs: null | JobListItem[]
    jobsPagination: PaginationMeta
    activeJob: JobFullItem | null
    poolingInterval: null | number
    setJobs: (jobs: JobListItem[]) => void
    addJobs: (jobs: JobListItem[]) => void
    updateJob: (job: JobListItem) => void
    deleteJob: (job: JobListItem) => void
    appendJob: (job: JobListItem) => void
    updatePaginationMeta: (meta: PaginationMeta) => void
    hasMore: () => boolean
    setActiveJob: (job: JobFullItem | null) => void
}

export const useAppStore = create<AppStore>((set, get) => ({
    jobs: null,
    activeJob: null,
    jobsPagination: {
        page: 1,
        limit: 20,
        total: undefined,
        pages: undefined,
    },
    poolingInterval: null,
    setJobs: (jobs: JobListItem[]) => set({jobs}),
    addJobs: (jobs: JobListItem[]) => set((state) => ({jobs: [...(state.jobs || []), ...jobs]})),
    appendJob: (job: JobListItem) => set((state) => ({jobs: [job, ...(state.jobs || [])]})),
    updateJob: (job: JobListItem) => set((state) => ({
        jobs: (state.jobs ?? []).map((item) => item.id === job.id ? job : item)
    })),
    deleteJob: (job: JobListItem) => set((state) => ({
        jobs: (state.jobs ?? []).filter((item) => item.id !== job.id)
    })),
    updatePaginationMeta: (meta: PaginationMeta) => set({jobsPagination: meta}),
    hasMore: () => {
        const state = get()
        return !!state.jobsPagination.pages && state.jobsPagination.page < state.jobsPagination.pages
    },
    setActiveJob: (job: JobFullItem | null) => set({activeJob: job}),
}))
