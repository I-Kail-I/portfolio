-- DropForeignKey
ALTER TABLE "works" DROP CONSTRAINT "works_image_id_fkey";

-- AddForeignKey
ALTER TABLE "works" ADD CONSTRAINT "works_image_id_fkey" FOREIGN KEY ("image_id") REFERENCES "images"("id") ON DELETE SET NULL ON UPDATE CASCADE;
