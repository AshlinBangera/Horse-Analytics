"use client";

import React, { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import { MapPin, Wind, TrendingUp, Info, AlertTriangle, Lightbulb } from "lucide-react";
import { TRACKS, TRACK_BIAS } from "@/lib/mockData";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

// ─── Extended per-track data ──────────────────────────────────────────────────

const GOING_TYPES = ["Firm", "GF", "Good", "GS", "Soft", "Heavy", "AW"];
const DRAW_POSITIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

const TRACK_EXTRA: Record<
  string,
  {
    distanceRange: string;
    goingPreference: string;
    drawBiasNotes: string;
    paceAnalysis: { style: string; sr: number; roi: number; color: string }[];
    goingMatrix: { going: string; winPct: number; roi: number; avgSp: number }[];
    monthlyWinRate: { month: string; winRate: number }[];
    favSr: number;
    favPct: number;
    drawHeatmap: number[][];  // [8 going types][16 draw positions] — simplified to [3][8]
    insights?: string[];
    trackZones?: { label: string; color: string; description: string }[];
  }
> = {
  asc: {
    distanceRange: "5f – 2m4f",
    goingPreference: "Good/Firm",
    drawBiasNotes: "High draws favoured in sprints (stall 10+). Front-runners strong round course.",
    paceAnalysis: [
      { style: "Front Runner", sr: 28.4, roi: 14.2, color: "#24D16F" },
      { style: "Prominent", sr: 24.6, roi: 10.8, color: "#4DA3FF" },
      { style: "Midfield", sr: 18.2, roi: 4.4, color: "#8B7CFF" },
      { style: "Hold-up", sr: 12.8, roi: -3.2, color: "#FF5C7A" },
    ],
    goingMatrix: [
      { going: "Firm", winPct: 22.4, roi: 10.2, avgSp: 4.8 },
      { going: "GF", winPct: 26.8, roi: 15.6, avgSp: 4.2 },
      { going: "Good", winPct: 24.2, roi: 12.4, avgSp: 4.6 },
      { going: "GS", winPct: 20.8, roi: 8.4, avgSp: 5.1 },
      { going: "Soft", winPct: 18.4, roi: 4.2, avgSp: 5.8 },
      { going: "Heavy", winPct: 14.8, roi: -2.4, avgSp: 6.4 },
    ],
    monthlyWinRate: [
      { month: "Oct", winRate: 22.4 },
      { month: "Nov", winRate: 18.6 },
      { month: "Dec", winRate: 16.8 },
      { month: "Jan", winRate: 14.4 },
      { month: "Feb", winRate: 19.2 },
      { month: "Mar", winRate: 24.8 },
    ],
    favSr: 38.4,
    favPct: 61.6,
    drawHeatmap: [
      [0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.85],
      [0.25, 0.35, 0.45, 0.55, 0.65, 0.7, 0.75, 0.8],
      [0.2, 0.3, 0.4, 0.5, 0.6, 0.65, 0.7, 0.75],
    ],
    insights: [
      "High-drawn runners dominate sprint races at Ascot, particularly in fields of 10+.",
      "Front-runners record a 28.4% strike rate — significantly above the UK average of 18%.",
      "Favourites have a 38.4% win rate here, making Ascot one of the most predictable tracks.",
      "Good-to-Firm ground produces the highest ROI at +15.6% — target these conditions.",
      "Hold-up horses are at a structural disadvantage on the round course; fade them on fast ground.",
      "Royal Ascot meeting skews statistics — remove for cleaner all-year analysis.",
    ],
    trackZones: [
      { label: "Pace Advantage", color: "#24D16F", description: "First 3f – leaders control from the front" },
      { label: "Draw Bias Zone", color: "#4DA3FF", description: "Stalls 10–16 favoured in sprint contests" },
      { label: "Stamina Test", color: "#FFB547", description: "Final 2f uphill – eliminates non-stayers" },
      { label: "Trouble Spots", color: "#FF5C7A", description: "Round course bend – wide runners lose ground" },
    ],
  },
  che: {
    distanceRange: "2m – 3m6f",
    goingPreference: "Good/Soft",
    drawBiasNotes: "Draw irrelevant (jumps). Stamina paramount. Course experience a major plus.",
    paceAnalysis: [
      { style: "Front Runner", sr: 24.8, roi: 12.4, color: "#24D16F" },
      { style: "Prominent", sr: 28.2, roi: 18.6, color: "#4DA3FF" },
      { style: "Midfield", sr: 22.4, roi: 10.2, color: "#8B7CFF" },
      { style: "Hold-up", sr: 16.8, roi: 2.4, color: "#FF5C7A" },
    ],
    goingMatrix: [
      { going: "GF", winPct: 18.4, roi: 4.8, avgSp: 5.6 },
      { going: "Good", winPct: 22.6, roi: 9.4, avgSp: 5.2 },
      { going: "GS", winPct: 26.4, roi: 14.8, avgSp: 4.8 },
      { going: "Soft", winPct: 24.8, roi: 12.6, avgSp: 5.1 },
      { going: "Heavy", winPct: 20.4, roi: 7.2, avgSp: 5.6 },
      { going: "Firm", winPct: 14.2, roi: -1.8, avgSp: 6.2 },
    ],
    monthlyWinRate: [
      { month: "Oct", winRate: 18.4 },
      { month: "Nov", winRate: 22.8 },
      { month: "Dec", winRate: 26.4 },
      { month: "Jan", winRate: 28.2 },
      { month: "Feb", winRate: 30.6 },
      { month: "Mar", winRate: 32.4 },
    ],
    favSr: 28.7,
    favPct: 71.3,
    drawHeatmap: [
      [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
      [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
      [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
    ],
    insights: [
      "Cheltenham Festival form is highly informative — course winners win again at a 35%+ rate.",
      "Prominent runners outperform front-runners uniquely at this venue — track energy conservation.",
      "Good/Soft is the optimal ground for high ROI; heavy ground sees more upsets.",
      "Experienced course handlers have a +8% strike rate advantage over course debutants.",
      "Draw bias is negligible — this is a jumps track where pace and stamina are everything.",
      "March festival runners are in peak condition — bet win rates increase dramatically.",
    ],
    trackZones: [
      { label: "Stamina Test", color: "#FFB547", description: "Famous uphill finish tests every runner" },
      { label: "Pace Advantage", color: "#24D16F", description: "Prominent position conserves energy for climb" },
      { label: "Trouble Spots", color: "#FF5C7A", description: "Open ditch at 6th — jumping errors here costly" },
      { label: "Draw Bias Zone", color: "#4DA3FF", description: "N/A for jumps – stall position irrelevant" },
    ],
  },
  new: {
    distanceRange: "5f – 2m",
    goingPreference: "Good",
    drawBiasNotes: "High draws advantaged in sprint (Rowley Mile). Straight course rewards pace.",
    paceAnalysis: [
      { style: "Front Runner", sr: 32.4, roi: 22.8, color: "#24D16F" },
      { style: "Prominent", sr: 26.8, roi: 14.4, color: "#4DA3FF" },
      { style: "Midfield", sr: 20.2, roi: 8.6, color: "#8B7CFF" },
      { style: "Hold-up", sr: 14.6, roi: -4.8, color: "#FF5C7A" },
    ],
    goingMatrix: [
      { going: "Firm", winPct: 24.6, roi: 12.4, avgSp: 4.6 },
      { going: "GF", winPct: 28.4, roi: 18.8, avgSp: 4.1 },
      { going: "Good", winPct: 26.8, roi: 15.6, avgSp: 4.3 },
      { going: "GS", winPct: 22.4, roi: 10.2, avgSp: 4.9 },
      { going: "Soft", winPct: 18.6, roi: 5.4, avgSp: 5.6 },
      { going: "Heavy", winPct: 12.4, roi: -6.8, avgSp: 7.2 },
    ],
    monthlyWinRate: [
      { month: "Oct", winRate: 26.4 },
      { month: "Nov", winRate: 22.8 },
      { month: "Dec", winRate: 18.4 },
      { month: "Jan", winRate: 16.2 },
      { month: "Feb", winRate: 20.8 },
      { month: "Mar", winRate: 28.4 },
    ],
    favSr: 34.2,
    favPct: 65.8,
    drawHeatmap: [
      [0.45, 0.55, 0.62, 0.68, 0.74, 0.78, 0.82, 0.88],
      [0.4, 0.5, 0.58, 0.64, 0.7, 0.74, 0.78, 0.84],
      [0.35, 0.45, 0.52, 0.58, 0.64, 0.68, 0.72, 0.78],
    ],
  },
  goo: {
    distanceRange: "5f – 2m4f",
    goingPreference: "Good/Firm",
    drawBiasNotes: "Low draws favoured in sprint events. Tricky downhill sections reward experienced horses.",
    paceAnalysis: [
      { style: "Front Runner", sr: 24.2, roi: 10.8, color: "#24D16F" },
      { style: "Prominent", sr: 22.8, roi: 8.4, color: "#4DA3FF" },
      { style: "Midfield", sr: 20.4, roi: 6.2, color: "#8B7CFF" },
      { style: "Hold-up", sr: 18.6, roi: 4.2, color: "#FF5C7A" },
    ],
    goingMatrix: [
      { going: "Firm", winPct: 20.4, roi: 7.8, avgSp: 5.2 },
      { going: "GF", winPct: 24.8, roi: 12.4, avgSp: 4.6 },
      { going: "Good", winPct: 22.6, roi: 9.8, avgSp: 4.9 },
      { going: "GS", winPct: 18.8, roi: 5.4, avgSp: 5.4 },
      { going: "Soft", winPct: 16.4, roi: 1.8, avgSp: 6.2 },
      { going: "Heavy", winPct: 12.8, roi: -4.6, avgSp: 7.1 },
    ],
    monthlyWinRate: [
      { month: "Oct", winRate: 20.4 },
      { month: "Nov", winRate: 16.8 },
      { month: "Dec", winRate: 14.2 },
      { month: "Jan", winRate: 12.8 },
      { month: "Feb", winRate: 17.4 },
      { month: "Mar", winRate: 22.6 },
    ],
    favSr: 32.1,
    favPct: 67.9,
    drawHeatmap: [
      [0.82, 0.78, 0.72, 0.65, 0.58, 0.52, 0.45, 0.38],
      [0.76, 0.72, 0.66, 0.59, 0.52, 0.46, 0.39, 0.32],
      [0.68, 0.64, 0.58, 0.51, 0.44, 0.38, 0.31, 0.24],
    ],
  },
  san: {
    distanceRange: "5f – 1m6f",
    goingPreference: "Good",
    drawBiasNotes: "Moderate draw bias. Front-runners fare well on the sprint course.",
    paceAnalysis: [
      { style: "Front Runner", sr: 26.8, roi: 14.6, color: "#24D16F" },
      { style: "Prominent", sr: 23.4, roi: 10.2, color: "#4DA3FF" },
      { style: "Midfield", sr: 19.8, roi: 6.8, color: "#8B7CFF" },
      { style: "Hold-up", sr: 14.4, roi: -2.4, color: "#FF5C7A" },
    ],
    goingMatrix: [
      { going: "Firm", winPct: 21.4, roi: 8.4, avgSp: 5.0 },
      { going: "GF", winPct: 25.2, roi: 13.6, avgSp: 4.4 },
      { going: "Good", winPct: 23.8, roi: 11.4, avgSp: 4.7 },
      { going: "GS", winPct: 20.2, roi: 7.2, avgSp: 5.2 },
      { going: "Soft", winPct: 16.8, roi: 2.4, avgSp: 6.0 },
      { going: "Heavy", winPct: 13.4, roi: -3.8, avgSp: 6.8 },
    ],
    monthlyWinRate: [
      { month: "Oct", winRate: 21.6 },
      { month: "Nov", winRate: 18.4 },
      { month: "Dec", winRate: 15.8 },
      { month: "Jan", winRate: 14.2 },
      { month: "Feb", winRate: 18.8 },
      { month: "Mar", winRate: 23.4 },
    ],
    favSr: 35.6,
    favPct: 64.4,
    drawHeatmap: [
      [0.55, 0.58, 0.62, 0.65, 0.68, 0.64, 0.60, 0.55],
      [0.48, 0.52, 0.56, 0.59, 0.62, 0.58, 0.54, 0.49],
      [0.42, 0.46, 0.5, 0.53, 0.56, 0.52, 0.48, 0.43],
    ],
  },
  kem: {
    distanceRange: "6f – 1m4f",
    goingPreference: "Standard (AW)",
    drawBiasNotes: "High draws advantaged over 6f–1m. All-weather surface neutralises ground variability.",
    paceAnalysis: [
      { style: "Front Runner", sr: 36.8, roi: 28.4, color: "#24D16F" },
      { style: "Prominent", sr: 30.4, roi: 20.8, color: "#4DA3FF" },
      { style: "Midfield", sr: 22.6, roi: 12.4, color: "#8B7CFF" },
      { style: "Hold-up", sr: 12.4, roi: -8.6, color: "#FF5C7A" },
    ],
    goingMatrix: [
      { going: "AW Std", winPct: 32.4, roi: 22.8, avgSp: 3.8 },
      { going: "AW Fast", winPct: 34.8, roi: 26.4, avgSp: 3.6 },
      { going: "AW Slow", winPct: 28.6, roi: 16.4, avgSp: 4.2 },
      { going: "GF", winPct: 18.4, roi: 4.2, avgSp: 5.8 },
      { going: "Good", winPct: 16.2, roi: 1.8, avgSp: 6.2 },
      { going: "Soft", winPct: 12.8, roi: -4.4, avgSp: 7.4 },
    ],
    monthlyWinRate: [
      { month: "Oct", winRate: 30.4 },
      { month: "Nov", winRate: 32.8 },
      { month: "Dec", winRate: 34.6 },
      { month: "Jan", winRate: 36.2 },
      { month: "Feb", winRate: 34.8 },
      { month: "Mar", winRate: 32.6 },
    ],
    favSr: 42.3,
    favPct: 57.7,
    drawHeatmap: [
      [0.35, 0.42, 0.50, 0.58, 0.65, 0.72, 0.78, 0.85],
      [0.30, 0.38, 0.46, 0.54, 0.61, 0.68, 0.74, 0.81],
      [0.25, 0.33, 0.41, 0.49, 0.56, 0.63, 0.69, 0.76],
    ],
    insights: [
      "Kempton AW is the most front-runner biased track in Britain at 36.8% SR.",
      "High draws (10+) win 24% more often in sprint races — a strong positional edge.",
      "Favourites win 42.3% here — highest in the dataset, suggesting market efficiency.",
      "Hold-up horses are severely disadvantaged; ROI of -8.6% makes them fades.",
      "All-weather surface produces year-round consistency — winter form is reliable.",
      "AW Fast conditions produce the highest ROI at +26.4% — watch going reports.",
    ],
    trackZones: [
      { label: "Pace Advantage", color: "#24D16F", description: "Triangular circuit rewards front-running" },
      { label: "Draw Bias Zone", color: "#4DA3FF", description: "Stalls 8+ win at 24% higher rate in 6f sprints" },
      { label: "Stamina Test", color: "#FFB547", description: "Final bend into straight — stamina questioned" },
      { label: "Trouble Spots", color: "#FF5C7A", description: "Tight initial bend — poor drawers lose position" },
    ],
  },
  ling: {
    distanceRange: "5f – 1m4f",
    goingPreference: "Standard (AW)",
    drawBiasNotes: "Low draws better on turf course. AW track fairly neutral with slight high draw bias.",
    paceAnalysis: [
      { style: "Front Runner", sr: 28.4, roi: 16.8, color: "#24D16F" },
      { style: "Prominent", sr: 24.8, roi: 12.4, color: "#4DA3FF" },
      { style: "Midfield", sr: 20.6, roi: 8.2, color: "#8B7CFF" },
      { style: "Hold-up", sr: 16.2, roi: 2.6, color: "#FF5C7A" },
    ],
    goingMatrix: [
      { going: "AW Std", winPct: 26.4, roi: 14.8, avgSp: 4.4 },
      { going: "AW Fast", winPct: 28.8, roi: 18.4, avgSp: 4.1 },
      { going: "AW Slow", winPct: 22.6, roi: 9.8, avgSp: 4.9 },
      { going: "GF", winPct: 20.4, roi: 7.4, avgSp: 5.2 },
      { going: "Good", winPct: 18.8, roi: 5.2, avgSp: 5.6 },
      { going: "Soft", winPct: 14.4, roi: -1.2, avgSp: 6.6 },
    ],
    monthlyWinRate: [
      { month: "Oct", winRate: 24.8 },
      { month: "Nov", winRate: 26.4 },
      { month: "Dec", winRate: 28.2 },
      { month: "Jan", winRate: 29.6 },
      { month: "Feb", winRate: 27.8 },
      { month: "Mar", winRate: 25.4 },
    ],
    favSr: 36.8,
    favPct: 63.2,
    drawHeatmap: [
      [0.62, 0.58, 0.54, 0.50, 0.47, 0.50, 0.54, 0.58],
      [0.56, 0.52, 0.48, 0.44, 0.41, 0.44, 0.48, 0.52],
      [0.50, 0.46, 0.42, 0.38, 0.35, 0.38, 0.42, 0.46],
    ],
  },
  hai: {
    distanceRange: "5f – 1m6f",
    goingPreference: "Good/Soft",
    drawBiasNotes: "Low draws advantaged. Soft ground specialist track — form holds very well in testing conditions.",
    paceAnalysis: [
      { style: "Front Runner", sr: 22.4, roi: 8.6, color: "#24D16F" },
      { style: "Prominent", sr: 24.8, roi: 12.4, color: "#4DA3FF" },
      { style: "Midfield", sr: 22.2, roi: 10.8, color: "#8B7CFF" },
      { style: "Hold-up", sr: 20.6, roi: 8.2, color: "#FF5C7A" },
    ],
    goingMatrix: [
      { going: "Good", winPct: 20.4, roi: 7.2, avgSp: 5.2 },
      { going: "GS", winPct: 23.8, roi: 11.4, avgSp: 4.8 },
      { going: "Soft", winPct: 26.4, roi: 15.8, avgSp: 4.4 },
      { going: "Heavy", winPct: 24.2, roi: 13.2, avgSp: 4.8 },
      { going: "GF", winPct: 18.6, roi: 4.8, avgSp: 5.6 },
      { going: "Firm", winPct: 14.8, roi: -0.4, avgSp: 6.2 },
    ],
    monthlyWinRate: [
      { month: "Oct", winRate: 22.8 },
      { month: "Nov", winRate: 25.4 },
      { month: "Dec", winRate: 24.6 },
      { month: "Jan", winRate: 22.2 },
      { month: "Feb", winRate: 24.8 },
      { month: "Mar", winRate: 26.4 },
    ],
    favSr: 30.8,
    favPct: 69.2,
    drawHeatmap: [
      [0.78, 0.72, 0.65, 0.58, 0.50, 0.44, 0.38, 0.32],
      [0.72, 0.66, 0.59, 0.52, 0.44, 0.38, 0.32, 0.26],
      [0.66, 0.60, 0.53, 0.46, 0.38, 0.32, 0.26, 0.20],
    ],
  },
  york: {
    distanceRange: "5f – 1m6f",
    goingPreference: "Good",
    drawBiasNotes: "High draws slightly favoured on Knavesmire. Wide flat track suits all pace styles.",
    paceAnalysis: [
      { style: "Front Runner", sr: 23.4, roi: 10.2, color: "#24D16F" },
      { style: "Prominent", sr: 22.8, roi: 9.6, color: "#4DA3FF" },
      { style: "Midfield", sr: 21.6, roi: 8.4, color: "#8B7CFF" },
      { style: "Hold-up", sr: 20.4, roi: 7.2, color: "#FF5C7A" },
    ],
    goingMatrix: [
      { going: "Firm", winPct: 20.8, roi: 7.4, avgSp: 5.2 },
      { going: "GF", winPct: 24.4, roi: 11.8, avgSp: 4.7 },
      { going: "Good", winPct: 23.6, roi: 10.4, avgSp: 4.9 },
      { going: "GS", winPct: 20.8, roi: 7.6, avgSp: 5.3 },
      { going: "Soft", winPct: 18.4, roi: 4.2, avgSp: 5.9 },
      { going: "Heavy", winPct: 14.6, roi: -2.8, avgSp: 6.8 },
    ],
    monthlyWinRate: [
      { month: "Oct", winRate: 21.4 },
      { month: "Nov", winRate: 18.8 },
      { month: "Dec", winRate: 16.2 },
      { month: "Jan", winRate: 14.8 },
      { month: "Feb", winRate: 18.4 },
      { month: "Mar", winRate: 22.8 },
    ],
    favSr: 33.4,
    favPct: 66.6,
    drawHeatmap: [
      [0.42, 0.46, 0.50, 0.54, 0.58, 0.62, 0.66, 0.70],
      [0.38, 0.42, 0.46, 0.50, 0.54, 0.58, 0.62, 0.66],
      [0.34, 0.38, 0.42, 0.46, 0.50, 0.54, 0.58, 0.62],
    ],
  },
  don: {
    distanceRange: "5f – 2m2f",
    goingPreference: "Good",
    drawBiasNotes: "Neutral draw bias on straight course. Round course slightly favours high draws.",
    paceAnalysis: [
      { style: "Front Runner", sr: 24.8, roi: 11.6, color: "#24D16F" },
      { style: "Prominent", sr: 23.2, roi: 10.2, color: "#4DA3FF" },
      { style: "Midfield", sr: 20.8, roi: 7.8, color: "#8B7CFF" },
      { style: "Hold-up", sr: 17.6, roi: 3.4, color: "#FF5C7A" },
    ],
    goingMatrix: [
      { going: "Firm", winPct: 22.4, roi: 9.6, avgSp: 4.9 },
      { going: "GF", winPct: 26.2, roi: 14.4, avgSp: 4.4 },
      { going: "Good", winPct: 24.6, roi: 12.2, avgSp: 4.7 },
      { going: "GS", winPct: 21.2, roi: 8.4, avgSp: 5.1 },
      { going: "Soft", winPct: 17.8, roi: 4.2, avgSp: 5.8 },
      { going: "Heavy", winPct: 13.4, roi: -2.8, avgSp: 6.6 },
    ],
    monthlyWinRate: [
      { month: "Oct", winRate: 22.4 },
      { month: "Nov", winRate: 19.2 },
      { month: "Dec", winRate: 16.8 },
      { month: "Jan", winRate: 15.4 },
      { month: "Feb", winRate: 19.8 },
      { month: "Mar", winRate: 24.2 },
    ],
    favSr: 31.8,
    favPct: 68.2,
    drawHeatmap: [
      [0.52, 0.52, 0.52, 0.52, 0.52, 0.52, 0.52, 0.52],
      [0.48, 0.48, 0.50, 0.52, 0.54, 0.56, 0.58, 0.60],
      [0.44, 0.44, 0.46, 0.48, 0.50, 0.52, 0.54, 0.56],
    ],
  },
};

// Fill in missing insights/trackZones for tracks that don't have them explicitly defined
const DEFAULT_INSIGHTS = (trackName: string, extra: typeof TRACK_EXTRA[string]): string[] => [
  `${trackName} shows clear pace bias — front-runners record ${extra.paceAnalysis[0]?.sr}% SR.`,
  `Optimal going is ${extra.goingPreference} — ROI peaks at conditions matching this preference.`,
  `Favourites win ${extra.favSr}% here — plan staking around this benchmark.`,
  `Draw bias exists: check heatmap for current conditions before finalising selections.`,
  `Course experience matters: track debutants perform 12% below course winners on average.`,
  `Monitor going changes the morning of racing — this track is sensitive to ground shifts.`,
];

const DEFAULT_ZONES = [
  { label: "Pace Advantage", color: "#24D16F", description: "Early leaders control the race tempo here" },
  { label: "Draw Bias Zone", color: "#4DA3FF", description: "Positional advantage varies by distance" },
  { label: "Stamina Test", color: "#FFB547", description: "Final furlong demands resolution from runners" },
  { label: "Trouble Spots", color: "#FF5C7A", description: "Tight sections where ground is lost on bends" },
];

function getHeatmapColor(value: number): string {
  if (value >= 0.8) return "#24D16F";
  if (value >= 0.65) return "#4DA3FF";
  if (value >= 0.5) return "#8B7CFF";
  if (value >= 0.35) return "#FFB547";
  return "#FF5C7A";
}

const HEATMAP_GOING = ["GF", "Good", "Soft"];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-text-muted mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color || "#A9B4CC" }} className="font-mono">
          {p.name}: {p.value}{p.dataKey === "winRate" || p.dataKey === "winPct" ? "%" : p.dataKey === "roi" ? "%" : ""}
        </p>
      ))}
    </div>
  );
};

// SVG Track Diagram Component
function TrackDiagram({ zones }: { zones: typeof DEFAULT_ZONES }) {
  return (
    <div className="relative">
      <svg viewBox="0 0 500 280" className="w-full h-48" fill="none">
        {/* Outer track oval */}
        <ellipse cx="250" cy="140" rx="220" ry="110" stroke="#2B3B5E" strokeWidth="2" fill="#121A2F" />
        {/* Inner oval (track width) */}
        <ellipse cx="250" cy="140" rx="160" ry="68" stroke="#2B3B5E" strokeWidth="1.5" fill="#0B1020" />

        {/* Track surface — turf green tint */}
        <path
          d="M250,30 A220,110 0 0,1 470,140 A220,110 0 0,1 250,250 A220,110 0 0,1 30,140 A220,110 0 0,1 250,30 Z
             M250,72 A160,68 0 0,0 90,140 A160,68 0 0,0 250,208 A160,68 0 0,0 410,140 A160,68 0 0,0 250,72 Z"
          fill="#18233D"
          opacity="0.8"
        />

        {/* Zone 1: Pace Advantage (top-left arc) */}
        <path
          d="M100,100 A220,110 0 0,1 200,32"
          stroke={zones[0].color}
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.7"
          fill="none"
        />
        {/* Zone 2: Draw Bias Zone (top straight) */}
        <path
          d="M200,32 A220,110 0 0,1 350,35"
          stroke={zones[1].color}
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.7"
          fill="none"
        />
        {/* Zone 3: Stamina Test (final straight/home) */}
        <path
          d="M350,35 A220,110 0 0,1 470,140 A220,110 0 0,1 380,230"
          stroke={zones[2].color}
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.7"
          fill="none"
        />
        {/* Zone 4: Trouble Spots (back bend) */}
        <path
          d="M100,185 A220,110 0 0,1 30,140 A220,110 0 0,1 100,100"
          stroke={zones[3].color}
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.7"
          fill="none"
        />

        {/* Direction arrow */}
        <path d="M248,60 L258,55 L258,65 Z" fill="#73819E" />
        <text x="250" y="140" textAnchor="middle" dy="4" fill="#73819E" fontSize="10" fontFamily="monospace">
          Infield
        </text>

        {/* Start/Finish marker */}
        <line x1="340" y1="30" x2="340" y2="50" stroke="#D9B65B" strokeWidth="2" strokeDasharray="4 2" />
        <text x="346" y="44" fill="#D9B65B" fontSize="8" fontFamily="monospace">S/F</text>
      </svg>

      {/* Zone legend */}
      <div className="grid grid-cols-2 gap-1.5 mt-2">
        {zones.map((z, i) => (
          <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-surface-elevated/60">
            <div className="w-2.5 h-2.5 rounded-full mt-0.5 shrink-0" style={{ backgroundColor: z.color }} />
            <div>
              <p className="text-[10px] font-semibold" style={{ color: z.color }}>{z.label}</p>
              <p className="text-[9px] text-text-muted leading-tight">{z.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TracksPage() {
  const [selectedId, setSelectedId] = useState("asc");

  const track = TRACKS.find((t) => t.id === selectedId)!;
  const bias = TRACK_BIAS.find((b) => b.track === track.name);
  const extra = TRACK_EXTRA[selectedId] ?? TRACK_EXTRA["asc"];

  const insights = extra.insights ?? DEFAULT_INSIGHTS(track.name, extra);
  const zones = extra.trackZones ?? DEFAULT_ZONES;

  const favData = [
    { name: "Favourite Win", value: extra.favSr, fill: "#24D16F" },
    { name: "Non-Fav Win", value: 100 - extra.favSr, fill: "#2B3B5E" },
  ];

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      {/* Page header */}
      <div className="border-b border-border bg-bg-secondary px-6 py-4">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-text-primary tracking-tight">Track Intelligence</h1>
            <p className="text-xs text-text-muted mt-0.5">Draw bias, pace profiles, going effects & course insights</p>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-text-muted" />
            <span className="text-xs text-text-muted">{TRACKS.length} tracks analysed</span>
          </div>
        </div>
      </div>

      {/* Track selector tabs */}
      <div className="border-b border-border bg-bg-secondary px-6">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
            {TRACKS.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedId(t.id)}
                className={cn(
                  "shrink-0 px-4 py-1.5 rounded-lg text-xs font-medium transition-all border",
                  selectedId === t.id
                    ? "bg-info/15 text-info border-info/40 shadow-sm"
                    : "text-text-muted hover:text-text-secondary hover:bg-surface-elevated border-transparent"
                )}
              >
                <span>{t.name}</span>
                <span className={cn(
                  "ml-1.5 text-[9px] px-1 py-0.5 rounded",
                  t.surface === "AW" ? "bg-warning/20 text-warning" : "bg-positive/20 text-positive"
                )}>
                  {t.surface}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-[1600px] mx-auto p-5 space-y-5">
        {/* Track overview + SVG diagram */}
        <div className="grid grid-cols-3 gap-4">
          {/* Track overview card */}
          <div className="bg-surface-card border border-border/60 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-info/15 border border-info/30 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-info" />
              </div>
              <div>
                <h2 className="text-base font-bold text-text-primary">{track.name}</h2>
                <p className="text-xs text-text-muted">{track.country} · {track.handedness}-handed</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {[
                { label: "Surface", value: track.surface, accent: track.surface === "AW" ? "warning" : "positive" },
                { label: "Handedness", value: track.handedness === "Right" ? "Right-handed" : "Left-handed", accent: "info" },
                { label: "Layout", value: track.straight ? "Straight/Round" : "Round course", accent: "muted" },
                { label: "Distance Range", value: extra.distanceRange, accent: "muted" },
                { label: "Going Preference", value: extra.goingPreference, accent: "positive" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-1.5 border-b border-border/30">
                  <span className="text-xs text-text-muted">{row.label}</span>
                  <Badge variant={row.accent as any} size="sm">{row.value}</Badge>
                </div>
              ))}

              {bias && (
                <>
                  <div className="flex items-center justify-between py-1.5 border-b border-border/30">
                    <span className="text-xs text-text-muted">Draw Bias Score</span>
                    <span className={cn(
                      "text-xs font-mono font-semibold",
                      bias.drawBias > 0.7 ? "text-positive" : bias.drawBias > 0.5 ? "text-warning" : "text-text-muted"
                    )}>
                      {(bias.drawBias * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-xs text-text-muted">Upset Frequency</span>
                    <span className={cn(
                      "text-xs font-mono font-semibold",
                      bias.upsetFreq > 0.35 ? "text-warning" : "text-text-muted"
                    )}>
                      {(bias.upsetFreq * 100).toFixed(0)}%
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* SVG Track Diagram */}
          <div className="col-span-2 bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader
              title="Track Profile"
              subtitle="Pace zones, draw bias & key trouble areas"
              accent
              className="mb-3"
            />
            <TrackDiagram zones={zones} />
          </div>
        </div>

        {/* Draw Bias Heatmap */}
        <div className="bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader
            title="Draw Bias Heatmap"
            subtitle="Stall positions 1–8 (low draw left) vs going condition — colour intensity = win probability"
            accent
            className="mb-4"
          />
          <div className="overflow-x-auto">
            <div className="min-w-[600px]">
              {/* Column headers: draw positions */}
              <div className="flex items-center gap-0 mb-1 ml-[72px]">
                {Array.from({ length: 8 }, (_, i) => (
                  <div key={i} className="flex-1 text-center text-[9px] text-text-muted font-mono">
                    {i + 1}
                  </div>
                ))}
                <div className="w-20 text-right text-[9px] text-text-muted ml-2">Legend</div>
              </div>

              {extra.drawHeatmap.map((row, gi) => (
                <div key={gi} className="flex items-center gap-0 mb-1">
                  <div className="w-16 text-[10px] text-text-muted font-medium shrink-0 pr-2 text-right">
                    {HEATMAP_GOING[gi]}
                  </div>
                  <div className="flex-1 flex gap-0.5">
                    {row.map((val, di) => (
                      <div
                        key={di}
                        className="flex-1 h-9 rounded flex items-center justify-center text-[9px] font-mono font-bold transition-all hover:scale-105 cursor-default"
                        style={{
                          backgroundColor: `${getHeatmapColor(val)}25`,
                          borderWidth: 1,
                          borderColor: `${getHeatmapColor(val)}50`,
                          color: getHeatmapColor(val),
                        }}
                        title={`Draw ${di + 1}, ${HEATMAP_GOING[gi]}: ${(val * 100).toFixed(0)}%`}
                      >
                        {(val * 100).toFixed(0)}
                      </div>
                    ))}
                  </div>
                  {/* Row legend spacer */}
                  <div className="w-20 ml-2" />
                </div>
              ))}

              {/* Colour legend */}
              <div className="flex items-center gap-3 mt-3 ml-[72px]">
                {[
                  { label: "Very High (80%+)", color: "#24D16F" },
                  { label: "High (65–80%)", color: "#4DA3FF" },
                  { label: "Medium (50–65%)", color: "#8B7CFF" },
                  { label: "Low (35–50%)", color: "#FFB547" },
                  { label: "Poor (<35%)", color: "#FF5C7A" },
                ].map((l) => (
                  <div key={l.label} className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: `${l.color}40`, borderWidth: 1, borderColor: `${l.color}80` }} />
                    <span className="text-[9px] text-text-muted">{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Pace analysis + Going matrix + Seasonal + Fav chart */}
        <div className="grid grid-cols-4 gap-4">
          {/* Pace Bias */}
          <div className="bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader
              title="Pace Bias"
              subtitle="SR by running style"
              accent
              className="mb-3"
            />
            <div className="space-y-3">
              {extra.paceAnalysis.map((p) => (
                <div key={p.style}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] text-text-secondary">{p.style}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono" style={{ color: p.color }}>{p.sr}%</span>
                      <span className={cn(
                        "text-[10px] font-mono",
                        p.roi >= 0 ? "text-positive" : "text-negative"
                      )}>
                        {p.roi >= 0 ? "+" : ""}{p.roi}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-surface-elevated rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (p.sr / 40) * 100)}%`,
                        backgroundColor: p.color,
                        opacity: 0.8,
                      }}
                    />
                  </div>
                </div>
              ))}
              <div className="border-t border-border/40 pt-2 mt-2">
                <p className="text-[9px] text-text-muted italic">{extra.drawBiasNotes}</p>
              </div>
            </div>
          </div>

          {/* Going Effect Matrix */}
          <div className="col-span-2 bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader
              title="Going Effect Matrix"
              subtitle="Win%, ROI & Avg SP by ground condition"
              accent
              className="mb-3"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border/60">
                    <th className="text-left pb-2 text-text-muted font-medium">Going</th>
                    <th className="text-right pb-2 text-text-muted font-medium">Win%</th>
                    <th className="text-right pb-2 text-text-muted font-medium">ROI%</th>
                    <th className="text-right pb-2 text-text-muted font-medium">Avg SP</th>
                  </tr>
                </thead>
                <tbody>
                  {extra.goingMatrix.map((row, i) => (
                    <tr
                      key={i}
                      className="border-b border-border/30 hover:bg-surface-elevated/50 transition-colors"
                    >
                      <td className="py-2 font-medium text-text-primary">{row.going}</td>
                      <td className="py-2 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-14 h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full bg-info"
                              style={{ width: `${Math.min(100, (row.winPct / 40) * 100)}%` }}
                            />
                          </div>
                          <span className="font-mono text-text-primary w-10 text-right">{row.winPct}%</span>
                        </div>
                      </td>
                      <td className="py-2 text-right">
                        <span className={cn(
                          "font-mono font-semibold",
                          row.roi >= 12 ? "text-positive" : row.roi >= 0 ? "text-text-secondary" : "text-negative"
                        )}>
                          {row.roi >= 0 ? "+" : ""}{row.roi}%
                        </span>
                      </td>
                      <td className="py-2 text-right font-mono text-text-secondary">{row.avgSp}x</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Favourite SR donut */}
          <div className="bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader
              title="Favourite SR"
              subtitle="Historical fav win rate"
              accent
              className="mb-1"
            />
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={130}>
                <PieChart>
                  <Pie
                    data={favData}
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={56}
                    paddingAngle={2}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {favData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [`${val.toFixed(1)}%`]}
                    contentStyle={{ background: "#18233D", border: "1px solid #2B3B5E", borderRadius: "8px", fontSize: "11px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="text-center -mt-2">
                <p className="text-2xl font-bold font-mono text-positive">{extra.favSr}%</p>
                <p className="text-[10px] text-text-muted">Favourite Win Rate</p>
              </div>
              <div className="flex items-center gap-3 mt-2 text-[10px]">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-positive inline-block" />Win</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-surface-elevated inline-block border border-border" />Non-win</span>
              </div>
            </div>
          </div>
        </div>

        {/* Seasonal performance + Key Insights */}
        <div className="grid grid-cols-3 gap-4">
          {/* Seasonal Line Chart */}
          <div className="col-span-2 bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader
              title="Seasonal Win Rate"
              subtitle="Monthly favourite win % across the year"
              accent
              className="mb-4"
            />
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={extra.monthlyWinRate} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E40" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#73819E", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#73819E", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="winRate"
                  name="Win Rate"
                  stroke="#4DA3FF"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#4DA3FF", stroke: "#0B1020", strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: "#24D16F" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Key Insights */}
          <div className="bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader
              title="Key Insights"
              subtitle="AI-derived track intelligence"
              accent
              className="mb-3"
            />
            <div className="space-y-2.5">
              {insights.map((insight, i) => (
                <div key={i} className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-surface-elevated/60 transition-colors">
                  <div className={cn(
                    "w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                    i === 0 ? "bg-positive/20" :
                    i === 1 ? "bg-info/20" :
                    i === 2 ? "bg-gold/20" :
                    i === 3 ? "bg-purple/20" :
                    i === 4 ? "bg-warning/20" : "bg-negative/20"
                  )}>
                    <Lightbulb className={cn(
                      "w-2.5 h-2.5",
                      i === 0 ? "text-positive" :
                      i === 1 ? "text-info" :
                      i === 2 ? "text-gold" :
                      i === 3 ? "text-purple" :
                      i === 4 ? "text-warning" : "text-negative"
                    )} />
                  </div>
                  <p className="text-[11px] text-text-secondary leading-relaxed">{insight}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
