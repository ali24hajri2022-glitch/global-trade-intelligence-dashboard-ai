export interface TradeRecord {
  Trade_Date: string; // YYYY-MM-DD
  Country: string;
  Product: string;
  Product_Category: string; // for Product Category slicer
  Company: string;
  Port: string;
  Trade_Type: "Import" | "Export";
  Quantity: number;
  Unit_Price: number;
  Total_Value_USD: number;
  Freight_Cost: number;
  Insurance_Cost: number;
  Customs_Duty: number;
  Final_Landed_Cost: number;
  Risk_Level: "Low" | "Medium" | "High";
  Shipment_Status: "Completed" | "In Transit" | "Under Customs Review" | "On Hold";
  Transport_Type: "Sea" | "Air" | "Road" | "Rail";
}

export interface DashboardFilters {
  year: string; // "All" | "2024" | "2025"
  tradeType: string; // "All" | "Import" | "Export"
  country: string; // "All" | or individual countries
  productCategory: string; // "All" | or individual categories
  riskLevel: string; // "All" | "Low" | "Medium" | "High"
}

export interface KPIStats {
  totalTradeValue: number;
  totalImports: number;
  totalExports: number;
  growthPercent: number; // compared to previous year/period based on logic
  priorTotalTradeValue: number;
}

export interface YoYData {
  year2024: number;
  year2025: number;
  growthPercent: number;
  diffUSD: number;
}

export interface AdvancedPortAnalytic {
  portName: string;
  totalValue: number;
  avgShipmentValue: number;
  capacityLevel: number;
  congestionLevel: "Low" | "Medium" | "High";
  shipmentCount: number;
}

export interface TopPerformanceTrend {
  name: string;
  val24: number;
  val25: number;
  growth: number;
}

export interface RiskIntelligence {
  highRiskPercent: number;
  highRiskCount: number;
  topRiskyCountries: { country: string; count: number }[];
  topRiskyProducts: { product: string; count: number }[];
  topRiskyCompanies: { company: string; count: number }[];
  warnings: string[];
}

export interface ShipmentPerformance {
  deliveredCount: number;
  deliveredPercent: number;
  pendingCount: number;
  pendingPercent: number;
  delayedCount: number;
  delayedPercent: number;
  cancelledCount: number;
  cancelledPercent: number;
}

export interface FreightCostAnalytic {
  totalFreight: number;
  freightPercentOfTrade: number;
  byCountry: { name: string; cost: number; percent: number }[];
  byProduct: { name: string; cost: number; percent: number }[];
  byTransportType: { name: string; cost: number; percent: number }[];
}

export interface LandedCostAnalytic {
  totalLandedCost: number;
  tradeValue: number;
  freightCost: number;
  insuranceCost: number;
  customsDuty: number;
  baseValuePercent: number;
  freightPercent: number;
  insurancePercent: number;
  customsPercent: number;
  topProducts: { name: string; cost: number }[];
  topCountries: { name: string; cost: number }[];
  importLandedCostBreakdown: { name: string; value: number }[];
  exportLandedCostBreakdown: { name: string; value: number }[];
}

export interface BenchmarkStat {
  label: string;
  baseline: number;
  current: number;
  diffPercent: number;
  isAbove: boolean;
}

export interface DataQualityIndicators {
  totalTransactions: number;
  activeCountries: number;
  activeProducts: number;
  activeCompanies: number;
  activePorts: number;
}

export interface SmartInsights {
  fastestGrowingCountry: string;
  highestValProduct: string;
  mostCongestedPort: string;
  topEntity: string;
  highestRiskCat: string;
}

export interface AdvancedAnalyticsResult {
  tradeBalance: {
    exports: number;
    imports: number;
    balance: number;
    isSurplus: boolean;
  };
  yoy: {
    total: YoYData;
    imports: YoYData;
    exports: YoYData;
  };
  gainers: {
    countries: TopPerformanceTrend[];
    declinersCountries: TopPerformanceTrend[];
    products: TopPerformanceTrend[];
    declinersProducts: TopPerformanceTrend[];
    companies: TopPerformanceTrend[];
    declinersCompanies: TopPerformanceTrend[];
  };
  portAnalytics: AdvancedPortAnalytic[];
  riskIntelligence: RiskIntelligence;
  shipmentPerformance: ShipmentPerformance;
  freightCost: FreightCostAnalytic;
  landedCost: LandedCostAnalytic;
  benchmarks: {
    avgTradeValue: BenchmarkStat;
    avgShipmentValue: BenchmarkStat;
    avgUnitPrice: BenchmarkStat;
    avgFreightCost: BenchmarkStat;
  };
  insights: string[];
  dataQuality: DataQualityIndicators;
}

export interface TradeAlert {
  id: string;
  title: string;
  description: string;
  type: "critical" | "warning" | "info";
  timestamp: string;
  metric: string;
  value: string;
  isAcknowledged: boolean;
}

export interface CustomRule {
  id: string;
  name: string;
  metric: "congestion" | "riskRate" | "tradeBalance" | "freightCostPercentage" | "delaysCount";
  operator: ">" | "<" | "==";
  threshold: number;
  type: "critical" | "warning" | "info";
  isActive: boolean;
  createdAt: string;
}

export interface RuleLog {
  timestamp: string;
  ruleName: string;
  evaluatedValue: number;
  threshold: number;
  status: "Triggered" | "Passed" | "Idle";
}

export interface ScenarioSettings {
  customDutyMultiplier: number; // e.g. 1.0 is neutral, 1.5 is +50%
  freightCostMultiplier: number;
  exchangeRateFluctuation: number; // e.g. -30% to +30%
  productPriceMultiplier: number;
  restrictedCountry: string; // "None" or a country name e.g. "China" to restrict
  portCapacityMultiplier: number;
}

export interface AuditLog {
  id?: string;
  timestamp: string;
  userEmail: string;
  action: string;
  details: string;
}

