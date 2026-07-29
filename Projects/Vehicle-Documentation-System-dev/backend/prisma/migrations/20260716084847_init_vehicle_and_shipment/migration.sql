-- CreateTable
CREATE TABLE `vehicles` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `recordCode` VARCHAR(50) NOT NULL,
    `vin` VARCHAR(17) NOT NULL,
    `make` VARCHAR(50) NOT NULL DEFAULT 'Hyundai',
    `model` VARCHAR(100) NOT NULL,
    `modelYear` INTEGER NOT NULL,
    `color` VARCHAR(20) NOT NULL,
    `engineType` VARCHAR(40) NULL,
    `productionDate` DATE NULL,
    `description` TEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `vehicles_recordCode_key`(`recordCode`),
    UNIQUE INDEX `vehicles_vin_key`(`vin`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `shipments` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `vehicleId` INTEGER NOT NULL,
    `shipmentNumber` VARCHAR(50) NOT NULL,
    `orderNumber` VARCHAR(50) NULL,
    `originFactory` VARCHAR(150) NOT NULL,
    `originCountry` VARCHAR(100) NOT NULL,
    `destinationCountry` VARCHAR(100) NOT NULL,
    `destinationPort` VARCHAR(150) NULL,
    `consignorName` VARCHAR(150) NULL,
    `consigneeName` VARCHAR(150) NULL,
    `carrierName` VARCHAR(150) NULL,
    `plannedShippingDate` DATE NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `shipments_vehicleId_key`(`vehicleId`),
    UNIQUE INDEX `shipments_shipmentNumber_key`(`shipmentNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `shipments` ADD CONSTRAINT `shipments_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `vehicles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
