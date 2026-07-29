-- CreateTable
CREATE TABLE `protective_materials` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `materialCode` VARCHAR(50) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `materialType` VARCHAR(100) NOT NULL,
    `supplier` VARCHAR(150) NULL,
    `standardName` VARCHAR(150) NULL,
    `certificateNumber` VARCHAR(100) NULL,
    `description` TEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `protective_materials_materialCode_key`(`materialCode`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `vehicle_materials` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `vehicleId` INTEGER NOT NULL,
    `protectiveMaterialId` INTEGER NOT NULL,
    `quantity` INTEGER NOT NULL,
    `usageLocation` VARCHAR(150) NOT NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `vehicle_materials_vehicleId_idx`(`vehicleId`),
    INDEX `vehicle_materials_protectiveMaterialId_idx`(`protectiveMaterialId`),
    UNIQUE INDEX `vehicle_materials_vehicleId_protectiveMaterialId_key`(`vehicleId`, `protectiveMaterialId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `vehicle_materials` ADD CONSTRAINT `vehicle_materials_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `vehicles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `vehicle_materials` ADD CONSTRAINT `vehicle_materials_protectiveMaterialId_fkey` FOREIGN KEY (`protectiveMaterialId`) REFERENCES `protective_materials`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
