/*
  Warnings:

  - You are about to drop the `AffiliateLink` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Carousel` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Payment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PaymentItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PaymentMethod` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Settings` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `WithdrawalRequest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `zrexpressTracking` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the column `commission` on the `OrderItem` table. All the data in the column will be lost.
  - You are about to drop the column `commissionPercentage` on the `OrderItem` table. All the data in the column will be lost.
  - You are about to drop the column `commissionStatus` on the `OrderItem` table. All the data in the column will be lost.
  - You are about to drop the column `affiliateCommission` on the `Product` table. All the data in the column will be lost.
  - You are about to alter the column `defaultCommissionRate` on the `Store` table. The data in that column could be lost. The data in that column will be cast from `Float` to `Int`.
  - You are about to drop the column `confirmateur_permissions` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `confirmedCommission` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `isAffiliate` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `paidCommission` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `pendingCommission` on the `User` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "AffiliateLink_code_key";

-- DropIndex
DROP INDEX "Settings_key_storeId_key";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "AffiliateLink";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "Carousel";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "Payment";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "PaymentItem";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "PaymentMethod";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "Settings";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "WithdrawalRequest";
PRAGMA foreign_keys=on;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "storeId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "totalAmount" REAL NOT NULL,
    "shippingAddress" TEXT NOT NULL,
    "wilaya" TEXT,
    "shippingCost" REAL NOT NULL DEFAULT 0,
    "shippingZoneId" TEXT,
    "guestName" TEXT,
    "guestEmail" TEXT,
    "guestPhone" TEXT,
    "statusUpdateDescription" TEXT,
    "confirmedById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "shippingType" TEXT,
    CONSTRAINT "Order_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Order_shippingZoneId_fkey" FOREIGN KEY ("shippingZoneId") REFERENCES "ShippingZone" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Order_confirmedById_fkey" FOREIGN KEY ("confirmedById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Order" ("confirmedById", "createdAt", "guestEmail", "guestName", "guestPhone", "id", "shippingAddress", "shippingCost", "shippingType", "shippingZoneId", "status", "statusUpdateDescription", "storeId", "totalAmount", "updatedAt", "userId", "wilaya") SELECT "confirmedById", "createdAt", "guestEmail", "guestName", "guestPhone", "id", "shippingAddress", "shippingCost", "shippingType", "shippingZoneId", "status", "statusUpdateDescription", "storeId", "totalAmount", "updatedAt", "userId", "wilaya" FROM "Order";
DROP TABLE "Order";
ALTER TABLE "new_Order" RENAME TO "Order";
CREATE TABLE "new_OrderItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "price" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_OrderItem" ("createdAt", "id", "orderId", "price", "productId", "quantity", "updatedAt") SELECT "createdAt", "id", "orderId", "price", "productId", "quantity", "updatedAt" FROM "OrderItem";
DROP TABLE "OrderItem";
ALTER TABLE "new_OrderItem" RENAME TO "OrderItem";
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" REAL NOT NULL,
    "image" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "subcategoryId" TEXT,
    "brand" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "inStock" BOOLEAN NOT NULL DEFAULT true,
    "isNew" BOOLEAN NOT NULL DEFAULT false,
    "discount" INTEGER NOT NULL DEFAULT 0,
    "rating" REAL NOT NULL DEFAULT 0,
    "reviews" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Product_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Product_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "Subcategory" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("brand", "categoryId", "createdAt", "description", "discount", "id", "image", "inStock", "isNew", "name", "price", "rating", "reviews", "storeId", "subcategoryId", "updatedAt") SELECT "brand", "categoryId", "createdAt", "description", "discount", "id", "image", "inStock", "isNew", "name", "price", "rating", "reviews", "storeId", "subcategoryId", "updatedAt" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE TABLE "new_Store" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "subdomain" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "logo" TEXT,
    "primaryColor" TEXT NOT NULL DEFAULT '#7c3aed',
    "secondaryColor" TEXT NOT NULL DEFAULT '#a855f7',
    "accentColor" TEXT NOT NULL DEFAULT '#ec4899',
    "adminEmail" TEXT NOT NULL,
    "adminPassword" TEXT NOT NULL,
    "isAffiliateEnabled" BOOLEAN NOT NULL DEFAULT true,
    "defaultCommissionRate" INTEGER NOT NULL DEFAULT 10,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Store" ("accentColor", "adminEmail", "adminPassword", "createdAt", "defaultCommissionRate", "description", "id", "isAffiliateEnabled", "logo", "name", "primaryColor", "secondaryColor", "subdomain", "updatedAt") SELECT "accentColor", "adminEmail", "adminPassword", "createdAt", "defaultCommissionRate", "description", "id", "isAffiliateEnabled", "logo", "name", "primaryColor", "secondaryColor", "subdomain", "updatedAt" FROM "Store";
DROP TABLE "Store";
ALTER TABLE "new_Store" RENAME TO "Store";
CREATE UNIQUE INDEX "Store_subdomain_key" ON "Store"("subdomain");
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'CLIENT',
    "storeId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "User_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_User" ("createdAt", "email", "id", "name", "password", "role", "storeId", "updatedAt") SELECT "createdAt", "email", "id", "name", "password", "role", "storeId", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_storeId_key" ON "User"("email", "storeId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
