"use client"

import { cn } from "@/lib/utils"

export function TrafficLight({ currentColor }) {
  return (
    <div className="flex flex-col items-center justify-center bg-gray-800 p-2 rounded-lg w-16">
      <div
        className={cn(
          "w-10 h-10 rounded-full mb-1 border-2 border-gray-700",
          currentColor === "red" ? "bg-red-500" : "bg-red-900/30",
        )}
      />
      <div
        className={cn(
          "w-10 h-10 rounded-full mb-1 border-2 border-gray-700",
          currentColor === "yellow" ? "bg-yellow-500" : "bg-yellow-900/30",
        )}
      />
      <div
        className={cn(
          "w-10 h-10 rounded-full border-2 border-gray-700",
          currentColor === "green" ? "bg-green-500" : "bg-green-900/30",
        )}
      />
    </div>
  )
}
