-- DropForeignKey
ALTER TABLE "JobUrl" DROP CONSTRAINT "JobUrl_jobId_fkey";

-- AddForeignKey
ALTER TABLE "JobUrl" ADD CONSTRAINT "JobUrl_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;
