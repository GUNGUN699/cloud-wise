export const SYSTEM_PARAMS = {
  targetUtilisation: 0.7,
  minInstances: 1,
  scaleUpDelayHours: 1,
  hoursInMonth: 720,
  rollNo: "YOUR_ROLL_NO", // <-- apna roll number yahan daal dena
  problem: 2,
};

export const RATE_CARD = {
  iaas: {
    small: { name: "IaaS VM Small (2 vCPU, 4 GB)", pricePerHour: 4, capacity: 100 },
    medium: { name: "IaaS VM Medium (4 vCPU, 8 GB)", pricePerHour: 8, capacity: 200 },
    large: { name: "IaaS VM Large (8 vCPU, 16 GB)", pricePerHour: 16, capacity: 400 },
  },
  reservedDiscount: 0.4,
  paas: { name: "PaaS App Instance", pricePerHour: 6, capacity: 150 },
  saas: { name: "SaaS Subscription", pricePerUserMonth: 150 },
  onPrem: {
    hardwareCost: 240000,
    amortizationMonths: 36,
    monthlyUpkeep: 3000,
    capacity: 400,
  },
  storagePerGbMonth: 2,
  dataTransferOutPerGb: 5,
};

export const TRAFFIC_TEMPLATES: Record<string, number[]> = {
  "College ERP": [10, 5, 5, 5, 10, 20, 40, 80, 150, 260, 220, 180, 160, 240, 280, 200, 120, 90, 70, 50, 40, 30, 20, 15],
  "Food Delivery": [40, 20, 10, 10, 15, 25, 45, 70, 90, 110, 140, 220, 320, 280, 150, 110, 130, 190, 290, 380, 350, 240, 140, 80],
  "Steady Startup": [60, 55, 50, 50, 55, 65, 80, 100, 120, 140, 150, 150, 140, 150, 150, 140, 120, 110, 100, 90, 80, 70, 65, 60],
};