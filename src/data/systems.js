/**
 * Electrical Systems & Energy Source definitions for ENERGY CONSERVATION.
 * Power is measured in kilowatts (kW); energy in kilowatt-hours (kWh).
 */

export const IMPORTANCE_LEVELS = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
};

export const ELECTRICAL_SYSTEMS = [
  {
    id: 'oxygen',
    name: 'Oxygen Generator',
    shortName: 'O₂ Gen',
    powerKw: 3.5,
    importance: IMPORTANCE_LEVELS.CRITICAL,
    category: 'life-support',
    icon: 'Wind',
    description:
      'Electrolysis scrubber maintaining breathable O₂ concentration across shelter decks.',
    consequenceOn: 'Replenishes shelter Oxygen (+1.45%/s).',
    consequenceOff: 'Oxygen declines steadily; below 35% causes hypoxia and health loss.',
  },
  {
    id: 'water',
    name: 'Water Purifier',
    shortName: 'H₂O Purifier',
    powerKw: 3.0,
    importance: IMPORTANCE_LEVELS.CRITICAL,
    category: 'life-support',
    icon: 'Droplets',
    description:
      'Reverse-osmosis filtration unit recycling greywater into potable drinking supply.',
    consequenceOn: 'Purifies clean Water (+1.50%/s).',
    consequenceOff: 'Water reserve drains continuously; dehydration harms survivor health.',
  },
  {
    id: 'fridge',
    name: 'Food Refrigerator',
    shortName: 'Cold Storage',
    powerKw: 2.2,
    importance: IMPORTANCE_LEVELS.HIGH,
    category: 'sustenance',
    icon: 'Snowflake',
    description:
      'Cryo-insulated ration vault keeping perishable food stocks fresh underground.',
    consequenceOn: 'Minimizes food spoilage (-0.28%/s consumption only).',
    consequenceOff: 'Food spoils 4x faster (-1.15%/s) due to warm ambient decay.',
  },
  {
    id: 'medical',
    name: 'Medical Equipment',
    shortName: 'MedBay',
    powerKw: 4.0,
    importance: IMPORTANCE_LEVELS.CRITICAL,
    category: 'medical',
    icon: 'HeartPulse',
    description:
      'Automated trauma monitors, oxygen concentrators, and diagnostic life-care bays.',
    consequenceOn: 'Actively heals survivors (+1.25%/s) when vital supplies are safe.',
    consequenceOff: 'No medical recovery; illnesses or injuries worsen without treatment.',
  },
  {
    id: 'security',
    name: 'Security Cameras',
    shortName: 'SecGrid',
    powerKw: 1.5,
    importance: IMPORTANCE_LEVELS.MEDIUM,
    category: 'defense',
    icon: 'ShieldAlert',
    description:
      'Perimeter motion sensors, airlock cameras, and automated blast-door locks.',
    consequenceOn: 'Maintains and restores Shelter Security (+1.40%/s).',
    consequenceOff: 'Security gradually drops during perimeter threats or breaches.',
  },
  {
    id: 'heating',
    name: 'Heating System',
    shortName: 'Thermal Heat',
    powerKw: 4.5,
    importance: IMPORTANCE_LEVELS.HIGH,
    category: 'climate',
    icon: 'Flame',
    description:
      'Geothermal resistive coils warming living quarters during sub-zero cold snaps.',
    consequenceOn: 'Raises shelter temperature (+0.75°C/s) toward comfortable range.',
    consequenceOff: 'No active heating; cold ambient conditions chill the shelter.',
  },
  {
    id: 'cooling',
    name: 'Cooling System',
    shortName: 'Cryo Cool',
    powerKw: 4.2,
    importance: IMPORTANCE_LEVELS.HIGH,
    category: 'climate',
    icon: 'Fan',
    description:
      'Liquid-loop heat exchangers venting excess reactor and surface heat.',
    consequenceOn: 'Lowers shelter temperature (-0.75°C/s) to prevent heatstroke.',
    consequenceOff: 'No active cooling; hot conditions or overload heat up the shelter.',
  },
  {
    id: 'comms',
    name: 'Communication Tower',
    shortName: 'Comms Array',
    powerKw: 5.0,
    importance: IMPORTANCE_LEVELS.HIGH,
    category: 'operations',
    icon: 'Radio',
    description:
      'High-gain subterranean relay transmitting encrypted distress & grid-sync signals.',
    consequenceOn: 'Charges signal transmission & grid synchronization progress.',
    consequenceOff: 'Zero radio transmission; rescue & grid-link progress pauses.',
  },
  {
    id: 'lighting',
    name: 'Emergency Lighting',
    shortName: 'LED Grid',
    powerKw: 1.0,
    importance: IMPORTANCE_LEVELS.HIGH,
    category: 'safety',
    icon: 'Lightbulb',
    description:
      'Low-wattage guidance strips preventing accidents and panic during darkness.',
    consequenceOn: 'Keeps corridors lit; prevents dark-induced injuries and security drift.',
    consequenceOff: 'Darkness lowers security slightly and increases accident risk.',
  },
  {
    id: 'entertainment',
    name: 'Entertainment System',
    shortName: 'Rec Lounge',
    powerKw: 2.5,
    importance: IMPORTANCE_LEVELS.LOW,
    category: 'luxury',
    icon: 'Tv',
    description:
      'Holographic media terminals and arcade consoles in the crew lounge.',
    consequenceOn: 'Consumes 2.5 kW non-essential power! Switch OFF during shortages.',
    consequenceOff: 'Saves 2.5 kW immediately with zero critical survival penalty.',
  },
];

export const SYSTEM_MAP = Object.fromEntries(
  ELECTRICAL_SYSTEMS.map((sys) => [sys.id, sys])
);

export const ENERGY_SOURCES_META = [
  {
    id: 'solar',
    name: 'Solar Panels',
    icon: 'Sun',
    description: 'Surface photovoltaic array. Output depends on day/night cycle and cloud cover.',
  },
  {
    id: 'wind',
    name: 'Wind Turbines',
    icon: 'Wind',
    description: 'High-altitude vertical turbines. Output varies with wind speed and storm damage.',
  },
  {
    id: 'generator',
    name: 'Backup Generator',
    icon: 'Fuel',
    description: 'Diesel-hydrogen hybrid generator. Toggle ON for reliable boost while fuel lasts.',
  },
  {
    id: 'emergencyBattery',
    name: 'Emergency Reserve',
    icon: 'BatteryCharging',
    description: 'Single-use high-density capacitor cells for instant emergency kWh injection.',
  },
];
