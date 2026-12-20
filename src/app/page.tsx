"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Cloud, Server, Database, Activity, Save, CheckCircle2 } from "lucide-react";

interface CostOption {
  option: string;
  compute: number;
  storage: number;
  transfer: number;
  total: number;
}

interface HourlyPoint {
  hour: string;
  rps: number;
  instancesNeeded: number;
  fixedInstances: number;
  elasticInstances: number;
}

interface EstimateResult {
  recommendation: {
    serviceModel: string;
    serviceReason: string;
    deploymentModel: string;
    deploymentReason: string;
  };
  costs: CostOption[];
  elasticity: {
    fixedPeakInstances: number;
    overProvisionWastePct: number;
    monthlySaved: number;
    slaBreachHours: number;
    hourlyData: HourlyPoint[];
  };
}

const DEFAULT_CURVE = [
  15, 12, 10, 10, 12, 18, 30, 45, 70, 95, 110, 120,
  115, 105, 100, 110, 125, 140, 130, 110, 85, 60, 35, 20,
];

export default function Home() {
  const [scenarioName, setScenarioName] = useState("Campus Portal Peak");
  const [users, setUsers] = useState(500);
  const [storageGb, setStorageGb] = useState(120);
  const [dataOutGb, setDataOutGb] = useState(300);
  const [needsOsControl, setNeedsOsControl] = useState(false);
  const [dataMustStayOnCampus, setDataMustStayOnCampus] = useState(false);
  const [trafficInput, setTrafficInput] = useState(DEFAULT_CURVE.join(", "));

  const [result, setResult] = useState<EstimateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function parseTrafficCurve(): number[] | null {
    const nums = trafficInput
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n >= 0);
    return nums.length === 24 ? nums : null;
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedId(null);

    const curve = parseTrafficCurve();
    if (!curve) {
      setError("Please enter exactly 24 comma-separated hourly RPS values.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioName,
          users,
          storageGb,
          dataOutGb,
          needsOsControl,
          dataMustStayOnCampus,
          trafficCurve: curve,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to estimate");
      setResult(data.result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    const curve = parseTrafficCurve();
    if (!curve || !result) return;

    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioName,
          users,
          storageGb,
          dataOutGb,
          needsOsControl,
          dataMustStayOnCampus,
          trafficCurve: curve,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save scenario");
      setSavedId(data.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Database save error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-sky-400">
              <Cloud className="w-7 h-7" />
              <h1 className="text-3xl font-bold tracking-tight text-white">
                CloudWise
              </h1>
            </div>
            <p className="text-slate-400 mt-1">
              Cloud service recommendation, cost estimator &amp; 24-hour elasticity simulator
            </p>
          </div>
          <a
            href="/health"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-500 text-slate-300 transition w-fit"
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            Health Endpoint
          </a>
        </header>

        {/* Form */}
        <form
          onSubmit={handleAnalyze}
          className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-5"
        >
          <h2 className="text-lg font-semibold text-white">Workload Parameters</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Scenario Name</label>
              <input
                type="text"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">Active Users</label>
              <input
                type="number"
                min={1}
                value={users}
                onChange={(e) => setUsers(Number(e.target.value))}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">Storage (GB)</label>
              <input
                type="number"
                min={0}
                value={storageGb}
                onChange={(e) => setStorageGb(Number(e.target.value))}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-1">Monthly Egress (GB)</label>
              <input
                type="number"
                min={0}
                value={dataOutGb}
                onChange={(e) => setDataOutGb(Number(e.target.value))}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={needsOsControl}
                onChange={(e) => setNeedsOsControl(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-sky-500"
              />
              Needs full OS-level control
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={dataMustStayOnCampus}
                onChange={(e) => setDataMustStayOnCampus(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-sky-500"
              />
              Sensitive data must stay on campus
            </label>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              24-Hour Traffic Curve (RPS, comma-separated)
            </label>
            <textarea
              rows={2}
              value={trafficInput}
              onChange={(e) => setTrafficInput(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-sky-500"
            />
          </div>

          {error && (
            <div className="text-sm text-rose-400 bg-rose-950/40 border border-rose-800 rounded-lg px-4 py-2">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold transition disabled:opacity-50"
            >
              {loading ? "Analyzing..." : "Analyze & Simulate"}
            </button>

            {result && (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Scenario"}
              </button>
            )}

            {savedId && (
              <span className="inline-flex items-center gap-1.5 text-sm text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Saved! ID: <code className="bg-slate-900 px-2 py-0.5 rounded">{savedId}</code>
              </span>
            )}
          </div>
        </form>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Recommendations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-sky-400 text-sm font-medium mb-2">
                  <Server className="w-4 h-4" />
                  Recommended Service Model
                </div>
                <div className="text-3xl font-bold text-white">
                  {result.recommendation.serviceModel}
                </div>
                <p className="text-slate-400 text-sm mt-2">
                  {result.recommendation.serviceReason}
                </p>
              </div>

              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-indigo-400 text-sm font-medium mb-2">
                  <Database className="w-4 h-4" />
                  Recommended Deployment Model
                </div>
                <div className="text-3xl font-bold text-white">
                  {result.recommendation.deploymentModel}
                </div>
                <p className="text-slate-400 text-sm mt-2">
                  {result.recommendation.deploymentReason}
                </p>
              </div>
            </div>

            {/* Cost Table */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 overflow-x-auto">
              <h2 className="text-lg font-semibold text-white mb-4">
                Monthly Cost Comparison (INR / 30 days)
              </h2>
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-3 pr-4">Option</th>
                    <th className="py-3 px-4 text-right">Compute</th>
                    <th className="py-3 px-4 text-right">Storage</th>
                    <th className="py-3 px-4 text-right">Egress</th>
                    <th className="py-3 pl-4 text-right text-white">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {result.costs.map((row) => (
                    <tr
                      key={row.option}
                      className="border-b border-slate-800/60 hover:bg-slate-800/30"
                    >
                      <td className="py-3 pr-4 font-medium text-white">{row.option}</td>
                      <td className="py-3 px-4 text-right text-slate-300">
                        ₹{row.compute.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-300">
                        ₹{row.storage.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-300">
                        ₹{row.transfer.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 pl-4 text-right font-bold text-sky-400">
                        ₹{row.total.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Elasticity Chart */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <h2 className="text-lg font-semibold text-white">
                  24-Hour Elasticity Simulation
                </h2>
                <div className="flex flex-wrap gap-4 text-sm">
                  <span className="text-slate-300">
                    Fixed Peak: <strong className="text-white">{result.elasticity.fixedPeakInstances} instances</strong>
                  </span>
                  <span className="text-amber-400">
                    Waste Avoided: <strong>{result.elasticity.overProvisionWastePct}%</strong>
                  </span>
                  <span className="text-emerald-400">
                    Est. Savings: <strong>₹{result.elasticity.monthlySaved.toLocaleString("en-IN")}/mo</strong>
                  </span>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={result.elasticity.hourlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="hour" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "#334155",
                        color: "#f8fafc",
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="fixedInstances"
                      name="Fixed Peak Instances"
                      stroke="#f43f5e"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="stepAfter"
                      dataKey="elasticInstances"
                      name="Elastic Instances"
                      stroke="#38bdf8"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}