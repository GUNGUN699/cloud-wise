export interface WorkloadInput {
  scenarioName?: string;
  users: number;
  storageGb: number;
  dataOutGb: number;
  needsOsControl?: boolean;
  dataMustStayOnCampus?: boolean;
  trafficCurve: number[]; // 24 hourly RPS values
}

export interface CostOption {
  option: string;
  compute: number;
  storage: number;
  transfer: number;
  total: number;
}

export interface HourlyPoint {
  hour: string;
  rps: number;
  instancesNeeded: number;
  fixedInstances: number;
  elasticInstances: number;
}

export function calculateEstimate(input: WorkloadInput) {
  const users = Math.max(1, Number(input.users) || 100);
  const storageGb = Math.max(0, Number(input.storageGb) || 50);
  const dataOutGb = Math.max(0, Number(input.dataOutGb) || 100);
  const needsOsControl = Boolean(input.needsOsControl);
  const dataMustStayOnCampus = Boolean(input.dataMustStayOnCampus);

  const trafficCurve =
    Array.isArray(input.trafficCurve) && input.trafficCurve.length === 24
      ? input.trafficCurve.map((v) => Math.max(0, Number(v) || 0))
      : Array(24).fill(Math.max(10, Math.round(users * 0.2)));

  // 1. Recommendation logic
  let serviceModel: "IaaS" | "PaaS" | "SaaS" = "PaaS";
  let serviceReason =
    "Balances low ops overhead with elastic scaling for variable traffic.";

  if (needsOsControl) {
    serviceModel = "IaaS";
    serviceReason =
      "OS-level control requires virtual machines with full administrative access.";
  } else if (users <= 50 && !dataMustStayOnCampus) {
    serviceModel = "SaaS";
    serviceReason =
      "Small user base benefits most from zero-maintenance managed subscriptions.";
  }

  let deploymentModel: "Public" | "Private" | "Hybrid" = "Public";
  let deploymentReason =
    "No campus data residency constraint; public cloud gives maximum elasticity.";

  if (dataMustStayOnCampus) {
    deploymentModel = "Hybrid";
    deploymentReason =
      "Keeps sensitive data on campus while bursting frontend traffic to public cloud.";
  }

  // 2. Cost calculation (INR / 30 days)
  const avgRps =
    trafficCurve.reduce((sum, r) => sum + r, 0) / trafficCurve.length;
  const peakRps = Math.max(...trafficCurve, 1);

  const rpsPerInstance = 50;
  const fixedPeakInstances = Math.max(1, Math.ceil(peakRps / rpsPerInstance));
  const avgInstances = Math.max(1, Math.ceil(avgRps / rpsPerInstance));

  const storageCost = Math.round(storageGb * 8); // ₹8/GB-mo
  const transferCost = Math.round(dataOutGb * 7); // ₹7/GB egress

  const onDemandIaasCompute = Math.round(fixedPeakInstances * 2800);
  const reservedIaasCompute = Math.round(fixedPeakInstances * 1850);
  const paasCompute = Math.round(avgInstances * 2400);
  const saasCompute = Math.round(users * 60);
  const onPremMonthly = Math.round(fixedPeakInstances * 4200 + storageGb * 4);

  const costs: CostOption[] = [
    {
      option: "On-Demand IaaS (Medium)",
      compute: onDemandIaasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: onDemandIaasCompute + storageCost + transferCost,
    },
    {
      option: "Reserved IaaS (Medium)",
      compute: reservedIaasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: reservedIaasCompute + storageCost + transferCost,
    },
    {
      option: "PaaS App Instances",
      compute: paasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: paasCompute + storageCost + transferCost,
    },
    {
      option: "SaaS Subscription",
      compute: saasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: saasCompute + storageCost + transferCost,
    },
    {
      option: "On-Premise Server",
      compute: onPremMonthly,
      storage: 0,
      transfer: 0,
      total: onPremMonthly,
    },
  ];

  // 3. 24-Hour Elasticity simulation
  const hourlyData: HourlyPoint[] = trafficCurve.map((rps, hour) => {
    const instancesNeeded = Math.max(1, Math.ceil(rps / rpsPerInstance));
    return {
      hour: `${String(hour).padStart(2, "0")}:00`,
      rps,
      instancesNeeded,
      fixedInstances: fixedPeakInstances,
      elasticInstances: instancesNeeded,
    };
  });

  const totalFixedInstanceHours = fixedPeakInstances * 24;
  const totalElasticInstanceHours = hourlyData.reduce(
    (sum, d) => sum + d.elasticInstances,
    0
  );

  const overProvisionWastePct =
    totalFixedInstanceHours > 0
      ? Math.max(
          0,
          Math.round(
            ((totalFixedInstanceHours - totalElasticInstanceHours) /
              totalFixedInstanceHours) *
              100
          )
        )
      : 0;

  const monthlySaved = Math.max(
    0,
    Math.round(
      ((totalFixedInstanceHours - totalElasticInstanceHours) / 24) * 2800
    )
  );

  const slaBreachHours = hourlyData.filter(
    (d) => d.rps > d.fixedInstances * rpsPerInstance
  ).length;

  return {
    recommendation: {
      serviceModel,
      serviceReason,
      deploymentModel,
      deploymentReason,
    },
    costs,
    elasticity: {
      fixedPeakInstances,
      overProvisionWastePct,
      monthlySaved,
      slaBreachHours,
      hourlyData,
    },
  };
}