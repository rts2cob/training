const telemetry = {
  speed: 96,
  temperature: 72,
  batteryLevel: 88,
  fuel: 64,
  gpsLocation: {
    latitude: 12.9716,
    longitude: 77.5946,
    heading: 48
  },
  mode: "Cruise",
  powerDraw: 42,
  range: 420,
  efficiency: 97,
  connection: "LINK STABLE"
};

const history = {
  speed: Array.from({ length: 24 }, () => telemetry.speed),
  temperature: Array.from({ length: 24 }, () => telemetry.temperature),
  route: Array.from({ length: 24 }, () => ({
    latitude: telemetry.gpsLocation.latitude,
    longitude: telemetry.gpsLocation.longitude
  }))
};

const routePlan = {
  waypoints: [
    { id: "wp1", label: "WP-1", latitude: 12.9722, longitude: 77.5951 },
    { id: "wp2", label: "WP-2", latitude: 12.9731, longitude: 77.5964 },
    { id: "wp3", label: "WP-3", latitude: 12.9714, longitude: 77.5978 }
  ],
  destination: { id: "dst", label: "Dock 7", latitude: 12.9702, longitude: 77.5988 }
};

const districtOrigins = [
  { label: "NORTH GRID", x: 24, y: 24, width: 126, height: 70 },
  { label: "EAST GRID", x: 170, y: 24, width: 126, height: 70 },
  { label: "CENTRAL LINK", x: 24, y: 104, width: 126, height: 92 },
  { label: "DOCK CORRIDOR", x: 170, y: 104, width: 126, height: 92 }
];

const dom = {
  timestamp: document.getElementById("timestamp"),
  vehicleMode: document.getElementById("vehicle-mode"),
  connectionStatus: document.getElementById("connection-status"),
  chipSpeed: document.getElementById("chip-speed"),
  chipBattery: document.getElementById("chip-battery"),
  chipFuel: document.getElementById("chip-fuel"),
  chipTemperature: document.getElementById("chip-temperature"),
  chipGps: document.getElementById("chip-gps"),
  speedGauge: document.getElementById("speed-gauge"),
  speedValue: document.getElementById("speed-value"),
  speedState: document.getElementById("speed-state"),
  rangeValue: document.getElementById("range-value"),
  powerValue: document.getElementById("power-value"),
  efficiencyValue: document.getElementById("efficiency-value"),
  batteryValue: document.getElementById("battery-value"),
  batteryState: document.getElementById("battery-state"),
  batteryDelta: document.getElementById("battery-delta"),
  batteryFill: document.getElementById("battery-fill"),
  fuelValue: document.getElementById("fuel-value"),
  fuelState: document.getElementById("fuel-state"),
  fuelDelta: document.getElementById("fuel-delta"),
  fuelFill: document.getElementById("fuel-fill"),
  temperatureValue: document.getElementById("temperature-value"),
  temperatureState: document.getElementById("temperature-state"),
  temperatureDelta: document.getElementById("temperature-delta"),
  temperatureFill: document.getElementById("temperature-fill"),
  systemStatus: document.getElementById("system-status"),
  alertSummary: document.getElementById("alert-summary"),
  eventLog: document.getElementById("event-log"),
  speedTrend: document.getElementById("speed-trend"),
  temperatureTrend: document.getElementById("temperature-trend"),
  trendSpeedLabel: document.getElementById("trend-speed-label"),
  trendTempLabel: document.getElementById("trend-temp-label"),
  gpsState: document.getElementById("gps-state"),
  gpsCoordinates: document.getElementById("gps-coordinates"),
  gpsDelta: document.getElementById("gps-delta"),
  gpsSector: document.getElementById("gps-sector"),
  gpsHeading: document.getElementById("gps-heading"),
  routeLabel: document.getElementById("route-label"),
  routeDestination: document.getElementById("route-destination"),
  routeDistance: document.getElementById("route-distance"),
  naviSpeed: document.getElementById("navi-speed"),
  naviTemperature: document.getElementById("navi-temperature"),
  naviBattery: document.getElementById("navi-battery"),
  naviFuel: document.getElementById("navi-fuel"),
  naviMode: document.getElementById("navi-mode"),
  naviConnection: document.getElementById("navi-connection"),
  naviRange: document.getElementById("navi-range"),
  naviPower: document.getElementById("navi-power"),
  naviTimestamp: document.getElementById("navi-timestamp"),
  naviCoordinates: document.getElementById("navi-coordinates"),
  naviHeading: document.getElementById("navi-heading"),
  naviSector: document.getElementById("navi-sector"),
  naviDestinationDistance: document.getElementById("navi-destination-distance"),
  routeTrace: document.getElementById("route-trace"),
  routeVehicleMarker: document.getElementById("route-vehicle-marker"),
  routeWaypoints: document.getElementById("route-waypoints"),
  routeDestinationMarker: document.getElementById("route-destination-marker"),
  mapRoads: document.getElementById("map-roads"),
  mapDistricts: document.getElementById("map-districts"),
  batteryCard: document.querySelector('[data-metric="battery"]'),
  fuelCard: document.querySelector('[data-metric="fuel"]'),
  temperatureCard: document.querySelector('[data-metric="temperature"]'),
  gpsCard: document.querySelector('[data-metric="gps"]')
};

const thresholds = {
  speed: { warning: 121, critical: 171 },
  temperature: { warning: 85, critical: 101 },
  batteryLevel: { warning: 30, critical: 15 },
  fuel: { warning: 20, critical: 10 }
};

const events = [{
  key: "boot",
  message: "Telemetry simulation initialized.",
  severity: "normal",
  timestamp: "BOOT"
}];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function formatTime(date) {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

function formatCoordinate(value, axis) {
  const direction = axis === "lat"
    ? value >= 0 ? "N" : "S"
    : value >= 0 ? "E" : "W";

  return `${Math.abs(value).toFixed(4)}° ${direction}`;
}

function formatHeading(heading) {
  return `${String(Math.round(heading)).padStart(3, "0")}°`;
}

function formatDistance(distanceKm) {
  return `${distanceKm.toFixed(1)} km`;
}

function getRouteSector(latitude, longitude) {
  const rowIndex = clamp(Math.floor((latitude - 12.969) / 0.0015), 0, 2);
  const colIndex = clamp(Math.floor((longitude - 77.592) / 0.0015), 0, 3);
  const row = ["A", "B", "C"][rowIndex];
  return `${row}${colIndex + 1}`;
}

function getDistanceKm(start, end) {
  const latDistance = (end.latitude - start.latitude) * 111;
  const avgLatitude = ((start.latitude + end.latitude) / 2) * (Math.PI / 180);
  const lonDistance = (end.longitude - start.longitude) * 111 * Math.cos(avgLatitude);
  return Math.sqrt((latDistance ** 2) + (lonDistance ** 2));
}

function determineMode(speed, batteryLevel) {
  if (batteryLevel < 16) {
    return "Eco Save";
  }

  if (speed < 8) {
    return "Idle";
  }

  if (speed > 145) {
    return "Sprint";
  }

  return "Cruise";
}

function getLevel(metric, value) {
  const limits = thresholds[metric];

  if (metric === "batteryLevel" || metric === "fuel") {
    if (value <= limits.critical) {
      return "critical";
    }

    if (value <= limits.warning) {
      return "warning";
    }

    return "healthy";
  }

  if (value >= limits.critical) {
    return "critical";
  }

  if (value >= limits.warning) {
    return "warning";
  }

  return "normal";
}

function driftTelemetry() {
  const pace = telemetry.mode === "Sprint" ? 1.8 : telemetry.mode === "Idle" ? 0.55 : 1;
  const speedDelta = randomBetween(-9, 11) * pace;
  const nextSpeed = clamp(telemetry.speed + speedDelta, 0, 198);
  const nextMode = determineMode(nextSpeed, telemetry.batteryLevel);
  const thermalBias = nextSpeed > 140 ? 1.35 : nextSpeed > 110 ? 0.7 : -0.35;
  const nextTemperature = clamp(telemetry.temperature + randomBetween(-1.2, 1.8) + thermalBias, 58, 116);
  const batteryDrain = nextMode === "Idle" ? randomBetween(-0.05, 0.08) : randomBetween(0.08, 0.32) + nextSpeed / 900;
  const fuelDrain = nextMode === "Idle" ? randomBetween(0.01, 0.03) : randomBetween(0.05, 0.16) + nextSpeed / 1200;

  telemetry.speed = Number(nextSpeed.toFixed(0));
  telemetry.temperature = Number(nextTemperature.toFixed(1));
  telemetry.batteryLevel = Number(clamp(telemetry.batteryLevel - batteryDrain, 4, 100).toFixed(1));
  telemetry.fuel = Number(clamp(telemetry.fuel - fuelDrain, 3, 100).toFixed(1));
  telemetry.mode = nextMode;
  telemetry.powerDraw = Number(clamp(telemetry.speed * 0.52 + randomBetween(6, 24), 0, 140).toFixed(0));
  telemetry.range = Math.round(clamp((telemetry.batteryLevel * 3.1) + (telemetry.fuel * 2.4), 24, 620));
  telemetry.efficiency = Math.round(clamp(100 - telemetry.temperature / 8 - telemetry.speed / 20, 61, 99));
  telemetry.connection = Math.random() > 0.985 ? "SIGNAL DEGRADED" : "LINK STABLE";

  const headingDrift = randomBetween(-8, 8);
  const nextHeading = (telemetry.gpsLocation.heading + headingDrift + 360) % 360;
  const distanceKm = (telemetry.speed * 0.9) / 3600;
  const headingRadians = (nextHeading * Math.PI) / 180;
  const latitudeDelta = (distanceKm / 111) * Math.cos(headingRadians);
  const longitudeScale = Math.max(Math.cos((telemetry.gpsLocation.latitude * Math.PI) / 180), 0.2);
  const longitudeDelta = (distanceKm / (111 * longitudeScale)) * Math.sin(headingRadians);

  telemetry.gpsLocation = {
    latitude: Number((telemetry.gpsLocation.latitude + latitudeDelta).toFixed(6)),
    longitude: Number((telemetry.gpsLocation.longitude + longitudeDelta).toFixed(6)),
    heading: Number(nextHeading.toFixed(0))
  };

  history.speed.push(telemetry.speed);
  history.temperature.push(telemetry.temperature);
  history.route.push({
    latitude: telemetry.gpsLocation.latitude,
    longitude: telemetry.gpsLocation.longitude
  });

  if (history.speed.length > 24) {
    history.speed.shift();
    history.temperature.shift();
  }

  if (history.route.length > 24) {
    history.route.shift();
  }
}

function setStateClass(element, level) {
  element.classList.remove("state-normal", "state-healthy", "state-warning", "state-critical");

  if (level === "healthy") {
    element.classList.add("state-healthy");
    return;
  }

  if (level === "normal") {
    element.classList.add("state-normal");
    return;
  }

  element.classList.add(`state-${level}`);
}

function setConnectionState(isDegraded) {
  dom.connectionStatus.classList.remove("state-normal", "state-warning");
  dom.connectionStatus.classList.add(isDegraded ? "state-warning" : "state-normal");
}

function setCardLevel(card, level) {
  card.classList.remove("is-warning", "is-critical");

  if (level === "warning") {
    card.classList.add("is-warning");
  }

  if (level === "critical") {
    card.classList.add("is-critical");
  }
}

function describeBattery(level) {
  if (level === "critical") {
    return "Immediate recharge required";
  }

  if (level === "warning") {
    return "Reserve buffer narrowing";
  }

  return "Charge cycle healthy";
}

function describeFuel(level) {
  if (level === "critical") {
    return "Refuel window critical";
  }

  if (level === "warning") {
    return "Reserve approaching limit";
  }

  return "Reserve nominal";
}

function describeTemperature(level) {
  if (level === "critical") {
    return "Thermal load critical";
  }

  if (level === "warning") {
    return "Cooling assist engaged";
  }

  return "Thermals steady";
}

function toPolylinePoints(values, min, max) {
  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 320;
      const normalized = (value - min) / (max - min || 1);
      const y = 110 - (normalized * 90);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function createMapProjection(points) {
  const latitudes = points.map((point) => point.latitude);
  const longitudes = points.map((point) => point.longitude);
  const minLatitude = Math.min(...latitudes);
  const maxLatitude = Math.max(...latitudes);
  const minLongitude = Math.min(...longitudes);
  const maxLongitude = Math.max(...longitudes);
  const latitudePadding = Math.max((maxLatitude - minLatitude) * 0.18, 0.00045);
  const longitudePadding = Math.max((maxLongitude - minLongitude) * 0.18, 0.00045);
  const boundedMinLatitude = minLatitude - latitudePadding;
  const boundedMaxLatitude = maxLatitude + latitudePadding;
  const boundedMinLongitude = minLongitude - longitudePadding;
  const boundedMaxLongitude = maxLongitude + longitudePadding;
  const latRange = boundedMaxLatitude - boundedMinLatitude || 0.0001;
  const lonRange = boundedMaxLongitude - boundedMinLongitude || 0.0001;

  return {
    project(point) {
      const normalizedLongitude = clamp((point.longitude - boundedMinLongitude) / lonRange, 0, 1);
      const normalizedLatitude = clamp((point.latitude - boundedMinLatitude) / latRange, 0, 1);
      const x = 24 + (normalizedLongitude * 272);
      const y = 196 - (normalizedLatitude * 172);
      return {
        x: Number(x.toFixed(1)),
        y: Number(y.toFixed(1))
      };
    }
  };
}

const routeAnchors = [...routePlan.waypoints, routePlan.destination];
const mapProjection = createMapProjection([
  ...history.route,
  ...routeAnchors,
  telemetry.gpsLocation
]);

function buildHeadingTriangle(point, heading) {
  const radians = (heading * Math.PI) / 180;
  const tipX = point.x + Math.sin(radians) * 16;
  const tipY = point.y - Math.cos(radians) * 16;
  const leftX = point.x + Math.sin(radians + 2.45) * 8;
  const leftY = point.y - Math.cos(radians + 2.45) * 8;
  const rightX = point.x + Math.sin(radians - 2.45) * 8;
  const rightY = point.y - Math.cos(radians - 2.45) * 8;
  return `${tipX.toFixed(1)},${tipY.toFixed(1)} ${leftX.toFixed(1)},${leftY.toFixed(1)} ${rightX.toFixed(1)},${rightY.toFixed(1)}`;
}

function initMapLayers() {
  const anchorPoints = routeAnchors.map((anchor) => ({
    ...anchor,
    ...mapProjection.project(anchor)
  }));
  const mapRoadPath = anchorPoints.map((point) => `${point.x},${point.y}`).join(" ");

  dom.mapDistricts.innerHTML = districtOrigins
    .map((district) => `
      <g>
        <rect class="map-district" x="${district.x}" y="${district.y}" width="${district.width}" height="${district.height}" rx="10"></rect>
        <text class="map-district-label" x="${district.x + 10}" y="${district.y + 18}">${district.label}</text>
      </g>
    `)
    .join("");

  dom.mapRoads.innerHTML = `
    <polyline class="map-road" points="${mapRoadPath}"></polyline>
    <polyline class="map-road-core" points="${mapRoadPath}"></polyline>
  `;

  dom.routeWaypoints.innerHTML = anchorPoints
    .filter((anchor) => anchor.id !== routePlan.destination.id)
    .map((anchor) => `
      <g>
        <line class="route-marker-stem" x1="${anchor.x}" y1="${anchor.y}" x2="${anchor.x + 18}" y2="${anchor.y - 18}"></line>
        <circle class="route-waypoint" cx="${anchor.x}" cy="${anchor.y}" r="5"></circle>
        <text class="route-marker-label" x="${anchor.x + 22}" y="${anchor.y - 20}">${anchor.label}</text>
      </g>
    `)
    .join("");

  const destinationPoint = anchorPoints.find((anchor) => anchor.id === routePlan.destination.id);
  dom.routeDestinationMarker.innerHTML = `
    <g>
      <line class="route-marker-stem" x1="${destinationPoint.x}" y1="${destinationPoint.y}" x2="${destinationPoint.x - 24}" y2="${destinationPoint.y - 22}"></line>
      <circle class="route-destination" cx="${destinationPoint.x}" cy="${destinationPoint.y}" r="7"></circle>
      <text class="route-marker-label" x="${destinationPoint.x - 80}" y="${destinationPoint.y - 26}">${routePlan.destination.label}</text>
    </g>
  `;
}

function appendEvent(message, severity, key) {
  const duplicate = events[events.length - 1]?.key === key;

  if (duplicate) {
    return;
  }

  events.push({
    key,
    message,
    severity,
    timestamp: formatTime(new Date())
  });

  if (events.length > 6) {
    events.shift();
  }

  dom.eventLog.innerHTML = events
    .slice()
    .reverse()
    .map((event) => {
      return `
        <li>
          <span class="event-time">${event.timestamp}</span>
          <span class="event-text">${event.message}</span>
          <span class="event-severity severity-${event.severity}">${event.severity}</span>
        </li>
      `;
    })
    .join("");
}

function updateAlerts(levels) {
  const criticalMetric = Object.entries(levels).find(([, level]) => level === "critical");
  const warningMetric = Object.entries(levels).find(([, level]) => level === "warning");

  if (criticalMetric) {
    const [metric] = criticalMetric;
    dom.systemStatus.textContent = "CRITICAL";
    setStateClass(dom.systemStatus, "critical");
    dom.alertSummary.textContent = `${metricLabel(metric)} is beyond safe operating range. Manual attention recommended.`;
    appendEvent(`${metricLabel(metric)} exceeded critical threshold.`, "critical", `${metric}-critical`);
    return;
  }

  if (warningMetric) {
    const [metric] = warningMetric;
    dom.systemStatus.textContent = "WARNING";
    setStateClass(dom.systemStatus, "warning");
    dom.alertSummary.textContent = `${metricLabel(metric)} is trending out of nominal range. Monitoring active.`;
    appendEvent(`${metricLabel(metric)} moved into warning range.`, "warning", `${metric}-warning`);
    return;
  }

  dom.systemStatus.textContent = "NOMINAL";
  setStateClass(dom.systemStatus, "normal");
  dom.alertSummary.textContent = "All telemetry channels operating within expected thresholds.";
  appendEvent("Telemetry returned to nominal range.", "normal", "nominal");
}

function metricLabel(metric) {
  if (metric === "batteryLevel") {
    return "Battery";
  }

  if (metric === "temperature") {
    return "Temperature";
  }

  return metric.charAt(0).toUpperCase() + metric.slice(1);
}

function render() {
  const speedLevel = getLevel("speed", telemetry.speed);
  const batteryLevel = getLevel("batteryLevel", telemetry.batteryLevel);
  const fuelLevel = getLevel("fuel", telemetry.fuel);
  const temperatureLevel = getLevel("temperature", telemetry.temperature);

  dom.timestamp.textContent = formatTime(new Date());
  dom.vehicleMode.textContent = telemetry.mode;
  dom.connectionStatus.textContent = telemetry.connection;
  setConnectionState(telemetry.connection !== "LINK STABLE");

  dom.speedValue.textContent = telemetry.speed;
  dom.speedState.textContent = speedLevel.toUpperCase();
  setStateClass(dom.speedState, speedLevel);
  dom.speedGauge.style.setProperty("--gauge-value", `${(telemetry.speed / 200) * 320}deg`);

  dom.rangeValue.textContent = `${telemetry.range} km`;
  dom.powerValue.textContent = `${telemetry.powerDraw} kW`;
  dom.efficiencyValue.textContent = `${telemetry.efficiency}%`;

  dom.batteryValue.textContent = `${Math.round(telemetry.batteryLevel)}%`;
  dom.batteryState.textContent = batteryLevel.toUpperCase();
  dom.batteryDelta.textContent = describeBattery(batteryLevel);
  dom.batteryFill.style.width = `${telemetry.batteryLevel}%`;
  setStateClass(dom.batteryState, batteryLevel);
  setCardLevel(dom.batteryCard, batteryLevel);

  dom.fuelValue.textContent = `${Math.round(telemetry.fuel)}%`;
  dom.fuelState.textContent = fuelLevel.toUpperCase();
  dom.fuelDelta.textContent = describeFuel(fuelLevel);
  dom.fuelFill.style.width = `${telemetry.fuel}%`;
  setStateClass(dom.fuelState, fuelLevel);
  setCardLevel(dom.fuelCard, fuelLevel);

  dom.temperatureValue.textContent = `${Math.round(telemetry.temperature)}°C`;
  dom.temperatureState.textContent = temperatureLevel.toUpperCase();
  dom.temperatureDelta.textContent = describeTemperature(temperatureLevel);
  dom.temperatureFill.style.width = `${(telemetry.temperature / 120) * 100}%`;
  setStateClass(dom.temperatureState, temperatureLevel);
  setCardLevel(dom.temperatureCard, temperatureLevel);

  dom.trendSpeedLabel.textContent = `${telemetry.speed} km/h`;
  dom.trendTempLabel.textContent = `${Math.round(telemetry.temperature)}°C`;
  dom.speedTrend.setAttribute("points", toPolylinePoints(history.speed, 0, 200));
  dom.temperatureTrend.setAttribute("points", toPolylinePoints(history.temperature, 55, 120));

  const sector = getRouteSector(telemetry.gpsLocation.latitude, telemetry.gpsLocation.longitude);
  const routePoints = history.route.map((point) => mapProjection.project(point));
  const currentPoint = routePoints[routePoints.length - 1];
  const destinationDistance = getDistanceKm(telemetry.gpsLocation, routePlan.destination);
  const formattedHeading = formatHeading(telemetry.gpsLocation.heading);

  dom.gpsState.textContent = telemetry.connection === "LINK STABLE" ? "TRACKED" : "DEGRADED";
  setStateClass(dom.gpsState, telemetry.connection === "LINK STABLE" ? "normal" : "warning");
  dom.gpsCoordinates.textContent = `${formatCoordinate(telemetry.gpsLocation.latitude, "lat")}, ${formatCoordinate(telemetry.gpsLocation.longitude, "lon")}`;
  dom.gpsDelta.textContent = `${sector} · heading ${formattedHeading}`;
  dom.gpsSector.textContent = sector;
  dom.gpsHeading.textContent = formattedHeading;
  dom.routeLabel.textContent = `Sector ${sector} · Route Active`;
  dom.routeDestination.textContent = routePlan.destination.label;
  dom.routeDistance.textContent = formatDistance(destinationDistance);
  dom.chipSpeed.textContent = `${telemetry.speed} km/h`;
  dom.chipBattery.textContent = `${Math.round(telemetry.batteryLevel)}%`;
  dom.chipFuel.textContent = `${Math.round(telemetry.fuel)}%`;
  dom.chipTemperature.textContent = `${Math.round(telemetry.temperature)}°C`;
  dom.chipGps.textContent = `${sector} · ${formattedHeading}`;
  dom.naviSpeed.textContent = `${telemetry.speed} km/h`;
  dom.naviTemperature.textContent = `${Math.round(telemetry.temperature)}°C`;
  dom.naviBattery.textContent = `${Math.round(telemetry.batteryLevel)}%`;
  dom.naviFuel.textContent = `${Math.round(telemetry.fuel)}%`;
  dom.naviMode.textContent = telemetry.mode;
  dom.naviConnection.textContent = telemetry.connection;
  dom.naviRange.textContent = `${telemetry.range} km`;
  dom.naviPower.textContent = `${telemetry.powerDraw} kW`;
  dom.naviTimestamp.textContent = dom.timestamp.textContent;
  dom.naviCoordinates.textContent = dom.gpsCoordinates.textContent;
  dom.naviHeading.textContent = formattedHeading;
  dom.naviSector.textContent = sector;
  dom.naviDestinationDistance.textContent = formatDistance(destinationDistance);
  dom.routeTrace.setAttribute("points", routePoints.map((point) => `${point.x},${point.y}`).join(" "));
  dom.routeVehicleMarker.innerHTML = `
    <g>
      <polygon class="vehicle-marker-heading" points="${buildHeadingTriangle(currentPoint, telemetry.gpsLocation.heading)}"></polygon>
      <circle class="vehicle-marker-ring" cx="${currentPoint.x}" cy="${currentPoint.y}" r="10"></circle>
      <circle class="vehicle-marker-core" cx="${currentPoint.x}" cy="${currentPoint.y}" r="4.5"></circle>
      <text class="vehicle-marker-label" x="${currentPoint.x + 14}" y="${currentPoint.y + 4}">LIVE</text>
    </g>
  `;
  setCardLevel(dom.gpsCard, telemetry.connection === "LINK STABLE" ? "normal" : "warning");

  updateAlerts({
    speed: speedLevel,
    batteryLevel,
    fuel: fuelLevel,
    temperature: temperatureLevel
  });
}

function tick() {
  driftTelemetry();
  render();
}

initMapLayers();
render();
setInterval(tick, 900);
