"use client"

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from "recharts"

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

export function TrafficChart({ data }) {
  // Transform data for the chart
  const chartData = data.map((item, index) => ({
    timestamp: index,
    north: item.north,
    south: item.south,
    east: item.east,
    west: item.west,
  }))

  return (
    <ChartContainer
      config={{
        north: {
          label: "North",
          color: "hsl(var(--chart-1))",
        },
        south: {
          label: "South",
          color: "hsl(var(--chart-2))",
        },
        east: {
          label: "East",
          color: "hsl(var(--chart-3))",
        },
        west: {
          label: "West",
          color: "hsl(var(--chart-4))",
        },
      }}
      className="h-[300px]"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <XAxis
            dataKey="timestamp"
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${10 - value}s ago`}
          />
          <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line type="monotone" dataKey="north" strokeWidth={2} activeDot={{ r: 6 }} stroke="var(--color-north)" />
          <Line type="monotone" dataKey="south" strokeWidth={2} activeDot={{ r: 6 }} stroke="var(--color-south)" />
          <Line type="monotone" dataKey="east" strokeWidth={2} activeDot={{ r: 6 }} stroke="var(--color-east)" />
          <Line type="monotone" dataKey="west" strokeWidth={2} activeDot={{ r: 6 }} stroke="var(--color-west)" />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
