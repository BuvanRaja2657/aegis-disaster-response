import {
  Waves,
  AlertTriangle,
  CloudRain,
  Wind,
  Droplets,
  ThermometerSun,
  Factory,
  Radiation,
} from "lucide-react";

export const DISASTER_TYPES = [
  { key: "earthquake", label: "Earthquakes", icon: Waves },
  { key: "tsunami", label: "Tsunamis", icon: AlertTriangle },
  { key: "storm", label: "Storms", icon: CloudRain },
  { key: "hurricane", label: "Hurricanes", icon: Wind },
  { key: "flood", label: "Floods", icon: Droplets },
  { key: "heatwave", label: "Heatwaves", icon: ThermometerSun },
  { key: "dam_failure", label: "Dam Failures", icon: Factory },
  { key: "nuclear", label: "Nuclear Incidents", icon: Radiation },
];

export const RISK_COLORS = {
  RED: "#ef4444",
  ORANGE: "#f97316",
  YELLOW: "#facc15",
  GREEN: "#10b981",
};

export const COUNTRY_EMBLEMS = {
  Japan: "JP",
  India: "IN",
  USA: "US",
  China: "CN",
  Brazil: "BR",
  default: "GLOBAL",
};
