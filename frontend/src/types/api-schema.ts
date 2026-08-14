export interface JobListItem {
    id: number
    status: JobStatus
    createdAt: string
    urlsTotal: number
    urlsCompleted: number
    urlsFailed: number
}

export enum JobStatus {
    completed = 'completed',
    pending = 'pending',
    in_progress = 'in_progress',
    failed = 'failed'
}

export interface JobUrlItem {
    id: number
    status: JobStatus
    url: string
    httpCode: number | null
    responseBody: string | null
}

export interface JobFullItem extends JobListItem {
    urls: JobUrlItem[]
}

export interface PaginationMeta {
    limit: number
    page: number
    pages?: number
    total?: number
}

export interface PaginatedResponse<T> {
    data: T
    meta: PaginationMeta
}

export interface CreateJobResponse {
    jobId: number
}


// Requests

export interface CreateJobRequest {
    urls: string[]
}
