import {CreateJobRequest, CreateJobResponse, JobFullItem, JobListItem, PaginatedResponse} from "@/types/api-schema";

export class ApiClient {
    constructor(
        private readonly baseUrl: string
    ) {
    }

    async getJobsList(page = 1, limit = 20) {
        return this.fetch<PaginatedResponse<JobListItem[]>>(`jobs?page=${page}&limit=${limit}`, {
            method: 'GET'
        })
    }

    async getFullJob(id: number) {
        return this.fetch<JobFullItem>(`jobs/${id}`, {
            method: 'GET'
        })
    }

    async createNewJob(data: CreateJobRequest) {
        return this.fetch<CreateJobResponse>('jobs', {
            method: 'POST',
            body: JSON.stringify(data),
            headers: {
                "Content-Type": 'application/json'
            }
        })
    }

    async deleteJob(id: number){
        return this.fetch<''>(`jobs/${id}`, {
            method: 'DELETE'
        })
    }

    async fetch<T>(url: string, payload = {}): Promise<T> {
        const resp = await fetch(`${this.baseUrl}/${url}`, {
            ...payload,
        })

        return await resp.json()
        // TODO handle errors
        // try {
        // } catch (error) {
        // }
    }
}
