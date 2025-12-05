"use client"

import { useEffect, useMemo, useState } from "react"
import { Activity, AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Car, Plus, Truck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type Direction = "north" | "south" | "east" | "west"

type TrafficSnapshot = Record<Direction, number>

type TrafficData = TrafficSnapshot & {
  totalVehicles: number
  emergencyActive: boolean
  emergencyDirection: string
  prioritizedDirection: string
  flowRates: Record<Direction, number>
  trafficLights: Record<Direction, string>
  history: TrafficSnapshot[]
}

const DIRECTIONS: Direction[] = ["north", "south", "east", "west"]

export default function TrafficDashboard() {
  const [trafficData, setTrafficData] = useState<TrafficData>({
    north: 35,
    south: 28,
    east: 22,
    west: 30,
    totalVehicles: 115,
    emergencyActive: false,
    emergencyDirection: "",
    prioritizedDirection: "",
    flowRates: {
      north: 320,
      south: 280,
      east: 210,
      west: 300,
    },
    trafficLights: {
      north: "green",
      south: "red",
      east: "red",
      west: "red",
    },
    history: Array.from({ length: 12 }, () => ({ north: 35, south: 28, east: 22, west: 30 })),
  })

  const [trafficCycle, setTrafficCycle] = useState({
    active: true,
    currentDirection: "north",
  })

  const calculateHourlyRate = (count: number) => Math.round(count * (1 + Math.random() * 0.5) * 3.6)

  useEffect(() => {
    const interval = setInterval(() => {
      setTrafficData((prev) => {
        const updated = { ...prev }

        let highestTraffic = 0
        let highestDirection = ""

        DIRECTIONS.forEach((dir) => {
          if (prev.trafficLights[dir] === "green") {
            updated[dir] = Math.max(0, prev[dir] - (Math.floor(Math.random() * 5) + 1))
          } else if (prev.trafficLights[dir] === "yellow") {
            updated[dir] = prev[dir] + Math.floor(Math.random() * 2)
          } else {
            updated[dir] = prev[dir] + Math.floor(Math.random() * 4)
          }

          updated.flowRates[dir] = calculateHourlyRate(updated[dir])

          if (updated[dir] > highestTraffic) {
            highestTraffic = updated[dir]
            highestDirection = dir
          }
        })

        updated.totalVehicles = updated.north + updated.south + updated.east + updated.west
        updated.prioritizedDirection = highestTraffic > 40 ? highestDirection : ""
        updated.history = [...prev.history.slice(1), { north: updated.north, south: updated.south, east: updated.east, west: updated.west }]

        return updated
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!trafficCycle.active || trafficData.emergencyActive) return

    const cycleDirections: Direction[] = ["north", "east", "south", "west"]
    const interval = setInterval(() => {
      setTrafficCycle((prev) => {
        const currentIndex = cycleDirections.indexOf(prev.currentDirection as Direction)
        const nextDirection = cycleDirections[(currentIndex + 1) % cycleDirections.length]

        setTrafficData((prevData) => ({
          ...prevData,
          trafficLights: {
            north: "red",
            south: "red",
            east: "red",
            west: "red",
            [nextDirection]: "green",
          },
        }))

        return {
          ...prev,
          currentDirection: nextDirection,
        }
      })
    }, 5000)

    return () => clearInterval(interval)
  }, [trafficCycle.active, trafficData.emergencyActive])

  const addVehicle = (direction: Direction) => {
    setTrafficData((prev) => {
      const updated = { ...prev }
      updated[direction] += 1
      updated.totalVehicles = updated.north + updated.south + updated.east + updated.west
      updated.flowRates = { ...updated.flowRates, [direction]: calculateHourlyRate(updated[direction]) }
      updated.history = [...prev.history.slice(1), { north: updated.north, south: updated.south, east: updated.east, west: updated.west }]
      return updated
    })
  }

  const changeTrafficLight = (direction: Direction, color: string) => {
    setTrafficCycle((prev) => ({ ...prev, active: false }))
    setTrafficData((prev) => ({
      ...prev,
      trafficLights: {
        north: "red",
        south: "red",
        east: "red",
        west: "red",
        [direction]: color,
      },
    }))
  }

  const toggleTrafficCycle = () => {
    if (trafficData.emergencyActive) return

    setTrafficCycle((prev) => {
      const newActive = !prev.active
      if (newActive) {
        setTrafficData((tData) => ({
          ...tData,
          trafficLights: { north: "green", south: "red", east: "red", west: "red" },
        }))
      }
      return { ...prev, active: newActive, currentDirection: "north" }
    })
  }

  const activateEmergency = (direction: Direction) => {
    setTrafficCycle((prev) => ({ ...prev, active: false }))
    setTrafficData((prev) => ({
      ...prev,
      emergencyActive: true,
      emergencyDirection: direction,
      trafficLights: { north: "red", south: "red", east: "red", west: "red", [direction]: "green" },
    }))
  }

  const clearEmergency = () => {
    setTrafficData((prev) => ({ ...prev, emergencyActive: false, emergencyDirection: "" }))
  }

  const getSignalClass = (direction: Direction) => {
    const state = trafficData.trafficLights[direction]
    if (state === "green") return "bg-emerald-400 shadow-[0_0_22px_rgba(52,211,153,0.75)]"
    if (state === "yellow") return "bg-amber-300 shadow-[0_0_22px_rgba(252,211,77,0.75)]"
    return "bg-rose-400 shadow-[0_0_22px_rgba(251,113,133,0.7)]"
  }

  const sparklinePoints = (direction: Direction) => {
    const values = trafficData.history.map((point) => point[direction])
    const min = Math.min(...values)
    const max = Math.max(...values)
    const range = Math.max(1, max - min)

    return values
      .map((value, index) => {
        const x = (index / (values.length - 1 || 1)) * 100
        const y = 28 - ((value - min) / range) * 24
        return `${x},${y}`
      })
      .join(" ")
  }

  const trendDelta = (direction: Direction) => {
    const points = trafficData.history
    if (points.length < 2) return 0
    return points[points.length - 1][direction] - points[points.length - 2][direction]
  }

  const directionCards = useMemo(
    () => [
      { key: "north" as Direction, title: "North Corridor", icon: ArrowUp },
      { key: "south" as Direction, title: "South Corridor", icon: ArrowDown },
      { key: "east" as Direction, title: "East Corridor", icon: ArrowRight },
      { key: "west" as Direction, title: "West Corridor", icon: ArrowLeft },
    ],
    []
  )

  const renderCard = (direction: Direction, title: string, Icon: any, animationDelay: number) => {
    const isPriority = trafficData.prioritizedDirection === direction
    const delta = trendDelta(direction)
    const deltaLabel = delta === 0 ? "steady" : delta > 0 ? `+${delta}` : `${delta}`

    return (
      <Card
        className={`animate-rise border-0 bg-white/75 backdrop-blur-xl shadow-[0_12px_35px_-15px_rgba(15,23,42,0.4)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_45px_-18px_rgba(15,23,42,0.55)] ${
          isPriority ? "ring-2 ring-amber-400/80" : ""
        }`}
        style={{ animationDelay: `${animationDelay}ms` }}
      >
        <CardHeader className="pb-3">
          <div className="mb-3 flex items-center justify-between">
            <div className="rounded-xl bg-slate-900 p-2 text-white">
              <Icon className="h-4 w-4" />
            </div>
            <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              {direction}
            </span>
          </div>
          <CardTitle className="text-base font-semibold text-slate-900">{title}</CardTitle>
          <CardDescription className="text-slate-500">Live trend and signal control</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold tracking-tight text-slate-900">{trafficData[direction]}</p>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Vehicles queued</p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2 text-right">
              <p className="text-xs uppercase tracking-wide text-slate-500">Flow</p>
              <p className="text-sm font-semibold text-slate-800">{trafficData.flowRates[direction]}/hr</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-1 flex items-center justify-between text-[11px] uppercase tracking-wide text-slate-500">
              <span>Trend</span>
              <span className={delta > 0 ? "text-rose-600" : delta < 0 ? "text-emerald-600" : "text-slate-500"}>{deltaLabel}</span>
            </div>
            <svg viewBox="0 0 100 30" className="h-12 w-full">
              <polyline fill="none" stroke="#0f172a" strokeWidth="2.3" points={sparklinePoints(direction)} />
            </svg>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-950 to-slate-800 p-4">
            <div className="mx-auto flex w-max items-center gap-3 rounded-full bg-slate-900/70 p-2">
              <div className={`h-4 w-4 rounded-full ${trafficData.trafficLights[direction] === "red" ? "bg-rose-400" : "bg-rose-900"}`} />
              <div className={`h-4 w-4 rounded-full ${trafficData.trafficLights[direction] === "yellow" ? "bg-amber-300" : "bg-amber-900"}`} />
              <div className={`h-4 w-4 rounded-full ${trafficData.trafficLights[direction] === "green" ? "bg-emerald-400" : "bg-emerald-900"}`} />
            </div>
            <div className="mt-3 flex items-center justify-center">
              <div className={`h-8 w-8 rounded-full ${getSignalClass(direction)} animate-signal-pulse`} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Button size="sm" variant="outline" className="border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100" onClick={() => changeTrafficLight(direction, "red")}>
              Red
            </Button>
            <Button size="sm" variant="outline" className="border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100" onClick={() => changeTrafficLight(direction, "yellow")}>
              Yellow
            </Button>
            <Button size="sm" variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100" onClick={() => changeTrafficLight(direction, "green")}>
              Green
            </Button>
          </div>

          <Button size="sm" className="w-full bg-slate-900 text-white hover:bg-slate-800" onClick={() => addVehicle(direction)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Vehicle
          </Button>

          {isPriority && (
            <div className="flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-2 text-xs font-semibold text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" />
              High Traffic Priority
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#dbf4ff_0%,_#f8fafc_38%,_#eef2ff_100%)]">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 md:px-8">
        <header className="animate-rise mb-6 rounded-2xl border border-white/60 bg-white/70 p-5 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.6)] backdrop-blur-xl md:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-900 p-3 text-white">
                <Car className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">Smart Traffic Command Center</h1>
                <p className="text-sm text-slate-600">Live monitoring, predictive priority, and emergency override</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">
              <Activity className="h-4 w-4 text-emerald-500" />
              System Live
            </div>
          </div>
        </header>

        <section className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="animate-rise border-0 bg-white/75 shadow-sm backdrop-blur" style={{ animationDelay: "90ms" }}>
            <CardContent className="pt-5">
              <p className="text-xs uppercase tracking-wider text-slate-500">Total Vehicles</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{trafficData.totalVehicles}</p>
            </CardContent>
          </Card>
          <Card className="animate-rise border-0 bg-white/75 shadow-sm backdrop-blur" style={{ animationDelay: "130ms" }}>
            <CardContent className="pt-5">
              <p className="text-xs uppercase tracking-wider text-slate-500">Auto Cycle</p>
              <p className={`mt-2 text-2xl font-bold ${trafficCycle.active ? "text-emerald-600" : "text-slate-500"}`}>{trafficCycle.active ? "ACTIVE" : "PAUSED"}</p>
            </CardContent>
          </Card>
          <Card className="animate-rise border-0 bg-white/75 shadow-sm backdrop-blur" style={{ animationDelay: "170ms" }}>
            <CardContent className="pt-5">
              <p className="text-xs uppercase tracking-wider text-slate-500">Priority Route</p>
              <p className="mt-2 text-2xl font-bold text-amber-600">{trafficData.prioritizedDirection ? trafficData.prioritizedDirection.toUpperCase() : "NONE"}</p>
            </CardContent>
          </Card>
          <Card className="animate-rise border-0 bg-white/75 shadow-sm backdrop-blur" style={{ animationDelay: "210ms" }}>
            <CardContent className="pt-5">
              <p className="text-xs uppercase tracking-wider text-slate-500">Emergency</p>
              <p className={`mt-2 text-2xl font-bold ${trafficData.emergencyActive ? "text-rose-600" : "text-emerald-600"}`}>{trafficData.emergencyActive ? "ACTIVE" : "CLEAR"}</p>
            </CardContent>
          </Card>
        </section>

        <main className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {directionCards.map((item, index) => renderCard(item.key, item.title, item.icon, 250 + index * 60))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="animate-rise border-0 bg-white/75 backdrop-blur-xl" style={{ animationDelay: "420ms" }}>
              <CardHeader>
                <CardTitle className="text-slate-900">Traffic Analytics</CardTitle>
                <CardDescription>Auto-cycling control and system snapshot</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-600">Total Vehicles</span>
                  <span className="font-bold text-slate-900">{trafficData.totalVehicles}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-600">Auto Traffic Cycle</span>
                  <span className={`font-bold ${trafficCycle.active ? "text-emerald-600" : "text-slate-500"}`}>{trafficCycle.active ? "ON" : "OFF"}</span>
                </div>
                <Button onClick={toggleTrafficCycle} className="bg-slate-900 text-white hover:bg-slate-800">
                  {trafficCycle.active ? "Stop Auto Mode" : "Start Auto Mode"}
                </Button>
              </CardContent>
            </Card>

            <Card className="animate-rise border-0 bg-white/75 backdrop-blur-xl" style={{ animationDelay: "470ms" }}>
              <CardHeader>
                <CardTitle className="text-slate-900">Emergency Controls</CardTitle>
                <CardDescription>Instant green corridor for emergency vehicles</CardDescription>
              </CardHeader>
              <CardContent>
                {!trafficData.emergencyActive ? (
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    <Button className="bg-rose-600 text-white hover:bg-rose-500" onClick={() => activateEmergency("north")}>
                      <Truck className="mr-2 h-4 w-4" />
                      North
                    </Button>
                    <Button className="bg-rose-600 text-white hover:bg-rose-500" onClick={() => activateEmergency("south")}>
                      <Truck className="mr-2 h-4 w-4" />
                      South
                    </Button>
                    <Button className="bg-rose-600 text-white hover:bg-rose-500" onClick={() => activateEmergency("east")}>
                      <Truck className="mr-2 h-4 w-4" />
                      East
                    </Button>
                    <Button className="bg-rose-600 text-white hover:bg-rose-500" onClick={() => activateEmergency("west")}>
                      <Truck className="mr-2 h-4 w-4" />
                      West
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                      Emergency Active: {trafficData.emergencyDirection.toUpperCase()}
                    </div>
                    <Button variant="destructive" onClick={clearEmergency}>
                      Clear Emergency
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
