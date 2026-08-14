-- AlterTable
ALTER TABLE "JobUrl"
ADD COLUMN "httpCode" INTEGER,
ADD COLUMN "responseBody" VARCHAR(200);
