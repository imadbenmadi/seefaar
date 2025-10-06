-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AppOffer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image" TEXT,
    "discount" INTEGER NOT NULL,
    "validFrom" DATETIME NOT NULL,
    "validUntil" DATETIME NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "price" REAL NOT NULL DEFAULT 0,
    "bulletPoints" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_AppOffer" ("createdAt", "description", "discount", "id", "image", "isActive", "title", "updatedAt", "validFrom", "validUntil") SELECT "createdAt", "description", "discount", "id", "image", "isActive", "title", "updatedAt", "validFrom", "validUntil" FROM "AppOffer";
DROP TABLE "AppOffer";
ALTER TABLE "new_AppOffer" RENAME TO "AppOffer";
CREATE INDEX "AppOffer_isActive_idx" ON "AppOffer"("isActive");
CREATE INDEX "AppOffer_validFrom_validUntil_idx" ON "AppOffer"("validFrom", "validUntil");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
