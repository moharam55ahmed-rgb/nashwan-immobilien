import React from "react";
import {
  Home,
  Building,
  Building2,
  Layers,
  Compass,
  Store,
  Map,
  Sparkles,
  Warehouse,
  Castle,
} from "lucide-react";
import { PropertyTypeOption } from "./PropertyTypeCard";

export const FIGMA_PROPERTY_TYPES: PropertyTypeOption[] = [
  {
    id: "single-family",
    label: "Single-family house",
    description: "Einfamilienhaus",
    icon: <Home size={22} />,
  },
  {
    id: "two-family",
    label: "Two-family house",
    description: "Zweifamilienhaus",
    icon: <Building size={22} />,
  },
  {
    id: "multi-family",
    label: "Multi-family building",
    description: "Mehrfamilienhaus",
    icon: <Building2 size={22} />,
  },
  {
    id: "condominium",
    label: "Condominium",
    description: "Eigentumswohnung",
    icon: <Layers size={22} />,
  },
  {
    id: "terraced",
    label: "Terraced house",
    description: "Reihenhaus",
    icon: <Home size={22} />,
  },
  {
    id: "semi-detached",
    label: "Semi-detached house",
    description: "Doppelhaushälfte",
    icon: <Building size={22} />,
  },
  {
    id: "bungalow",
    label: "Bungalow",
    description: "Bungalow",
    icon: <Home size={22} />,
  },
  {
    id: "commercial",
    label: "Commercial property",
    description: "Gewerbe",
    icon: <Store size={22} />,
  },
  {
    id: "land",
    label: "Land / plot",
    description: "Grundstück",
    icon: <Map size={22} />,
  },
  {
    id: "other",
    label: "Other",
    description: "Sonstiges",
    icon: <Sparkles size={22} />,
  },
];
