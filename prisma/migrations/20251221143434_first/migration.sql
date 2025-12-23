-- CreateTable
CREATE TABLE `Employee` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `department` VARCHAR(191) NOT NULL,
    `role` VARCHAR(191) NOT NULL,
    `joiningDate` DATETIME(3) NOT NULL,
    `status` ENUM('ACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    `performanceScore` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Employee_name_idx`(`name`),
    INDEX `Employee_department_idx`(`department`),
    INDEX `Employee_role_idx`(`role`),
    INDEX `Employee_status_idx`(`status`),
    INDEX `Employee_joiningDate_idx`(`joiningDate` DESC),
    INDEX `Employee_department_status_idx`(`department`, `status`),
    INDEX `Employee_status_joiningDate_idx`(`status`, `joiningDate` DESC),
    FULLTEXT INDEX `Employee_name_department_role_idx`(`name`, `department`, `role`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
