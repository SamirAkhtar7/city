-- CreateTable
CREATE TABLE `LoanNumberCounter` (
    `year` INTEGER NOT NULL,
    `sequence` INTEGER NOT NULL DEFAULT 0,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`year`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `State` (
    `stateCode` VARCHAR(191) NOT NULL,
    `stateName` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`stateCode`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `City` (
    `cityCode` VARCHAR(191) NOT NULL,
    `cityName` VARCHAR(191) NOT NULL,
    `stateCode` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`cityCode`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `userName` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_userName_key`(`userName`),
    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `City` ADD CONSTRAINT `City_stateCode_fkey` FOREIGN KEY (`stateCode`) REFERENCES `State`(`stateCode`) ON DELETE RESTRICT ON UPDATE CASCADE;
