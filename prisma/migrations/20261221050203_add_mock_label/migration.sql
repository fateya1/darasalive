-- AlterTable
ALTER TABLE "Material" ADD COLUMN     "mockLabel" TEXT;

-- CreateIndex
CREATE INDEX "Material_mockLabel_idx" ON "Material"("mockLabel");
