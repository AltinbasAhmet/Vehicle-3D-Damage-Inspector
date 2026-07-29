import prisma from "../config/prisma";

export async function getPublicVehicleByRecordCode(
  recordCode: string
) {
  return prisma.vehicle.findFirst({
    where: {
      recordCode,
      isActive: true
    },
    select: {
      id: true,
      recordCode: true,
      vin: true,
      make: true,
      model: true,
      modelYear: true,
      color: true,
      engineType: true,
      productionDate: true,
      description: true,
      createdAt: true,
      updatedAt: true,

      shipment: {
        select: {
          shipmentNumber: true,
          orderNumber: true,
          originFactory: true,
          originCountry: true,
          destinationCountry: true,
          destinationPort: true,
          consignorName: true,
          consigneeName: true,
          carrierName: true,
          plannedShippingDate: true,
          notes: true
        }
      },

      vehicleMaterials: {
        select: {
          id: true,
          quantity: true,
          usageLocation: true,
          notes: true,

          protectiveMaterial: {
            select: {
              id: true,
              materialCode: true,
              name: true,
              materialType: true,
              supplier: true,
              standardName: true,
              certificateNumber: true,
              description: true
            }
          }
        },
        orderBy: {
          createdAt: "asc"
        }
      },

      damageRecords: {
        select: {
          id: true,
          category: true,
          note: true,
          createdAt: true,
          updatedAt: true
        },
        orderBy: {
          createdAt: "asc"
        }
      },


      files: {
        select: {
          id: true,
          originalName: true,
          storedName: true,
          filePath: true,
          mimeType: true,
          fileSize: true,
          category: true,
          description: true,
          createdAt: true
        },
        orderBy: {
          createdAt: "desc"
        }
      }
    }
  });
}