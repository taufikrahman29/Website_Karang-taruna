"use client";

import React from "react";
import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AddToCalendarButton({
  title,
  description,
  location,
  startDate,
  endDate,
}: {
  title: string;
  description: string;
  location: string;
  startDate: string;
  endDate?: string | null;
}) {
  const formatICSDate = (iso: string) =>
    new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const handleDownloadIcs = () => {
    const start = formatICSDate(startDate);
    const end = endDate
      ? formatICSDate(endDate)
      : formatICSDate(new Date(new Date(startDate).getTime() + 2 * 3600 * 1000).toISOString());

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Karang Taruna Kecamatan Cikancung//E-Agenda//ID",
      "BEGIN:VEVENT",
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${title.replace(/\n/g, " ")}`,
      `DESCRIPTION:${description.replace(/\n/g, " ").slice(0, 300)}`,
      `LOCATION:${location.replace(/\n/g, " ")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "agenda-karang-taruna-cikancung.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleDownloadIcs}>
      <CalendarPlus className="h-4 w-4 text-[#1D4ED8]" />
      <span>Simpan Pengingat Kalender (.ics)</span>
    </Button>
  );
}

