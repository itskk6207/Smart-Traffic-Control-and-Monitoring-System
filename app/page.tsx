"use client"

import { useEffect, useState } from "react"
import { Activity, AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Car, Plus, Truck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TrafficChart } from "../traffic-chart"
import { EmergencyModal } from "../emergency-modal"
import { TrafficLight } from "../traffic-light"

export default function TrafficDashboard() {
  const [trafficData, setTrafficData] = useState({
    north: 0,
    south: 0,
    east: 0,
    west: 0,
    emergencyActive: false,
    emergencyDirection: "",
    totalVehicles: 0,
    flowRates: {
      north: 0,
      south: 0,
      east: 0,
      west: 0,
    },
    trafficLights: {
      north: "red",
      south: "red",
      east: "red",
      west: "red",
    },
    prioritizedDirection: "",
    history: Array(10).fill({ north: 0, south: 0, east: 0, west: 0 }),
    lastAnalyticsUpdate: new Date(),
  })

  const [showEmergencyModal, setShowEmergencyModal] = useState(false)
  const [trafficCycle, setTrafficCycle] = useState({
    active: false,
    currentDirection: "north",
    timer: 30,
    yellowTimer: 0,
  })

  // Traffic light cycle simulation
  useEffect(() => {
    if (!trafficCycle.active) return

    // Don't run traffic cycle if emergency is active
    if (trafficData.emergencyActive) return

    const interval = setInterval(() => {
      setTrafficCycle((prev) => {
        // Yellow light phase
        if (prev.yellowTimer > 0) {
          return {
            ...prev,
            yellowTimer: prev.yellowTimer - 1,
          }
        }

        // Green light phase ending, switch to yellow
        if (prev.timer <= 0) {
          // Set current direction to yellow
          setTrafficData((tData) => ({
            ...tData,
            trafficLights: {
              ...tData.trafficLights,
              [prev.currentDirection]: "yellow",
            },
          }))

          // Determine next direction in cycle
          const directions = ["north", "east", "south", "west"]
          const currentIndex = directions.indexOf(prev.currentDirection)
          const nextDirection = directions[(currentIndex + 1) % directions.length]

          return {
            ...prev,
            yellowTimer: 5, // 5 seconds yellow light
            currentDirection: nextDirection,
            timer: 30, // Reset timer for next direction
          }
        }

        // After yellow phase, switch to next direction
        if (prev.yellowTimer === 0 && prev.timer === 30) {
          // Set all lights to red except current direction
          const newLights = {
            north: "red",
            south: "red",
            east: "red",
            west: "red",
          }
          newLights[prev.currentDirection] = "green"

          setTrafficData((tData) => ({
            ...tData,
            trafficLights: newLights,
          }))
        }

        // Continue green light phase
        return {
          ...prev,
          timer: prev.timer - 1,
        }
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [trafficCycle.active, trafficData.emergencyActive])

  // Simulate receiving data from Java backend
  useEffect(() => {
    const interval = setInterval(() => {
      // In a real implementation, this would fetch data from the Java backend
      setTrafficData((prev) => {
        // Skip automatic updates if emergency is active
        if (prev.emergencyActive) {
          // Only update the emergency direction
          const direction = prev.emergencyDirection
          const newValue = Math.max(0, prev[direction] - Math.floor(Math.random() * 3))

          return {
            ...prev,
            [direction]: newValue,
            flowRates: {
              ...prev.flowRates,
              [direction]: calculateHourlyRate(newValue),
            },
            lastAnalyticsUpdate: new Date(),
          }
        }

        // Check for prioritized direction due to high traffic
        let prioritizedDirection = ""
        const maxTraffic = Math.max(prev.north, prev.south, prev.east, prev.west)
        if (maxTraffic > 20) {
          // Threshold for high traffic
          if (prev.north === maxTraffic) prioritizedDirection = "north"
          else if (prev.south === maxTraffic) prioritizedDirection = "south"
          else if (prev.east === maxTraffic) prioritizedDirection = "east"
          else if (prev.west === maxTraffic) prioritizedDirection = "west"
        }

        // Simulate automatic vehicle addition
        const directions = ["north", "south", "east", "west"]
        const newValues = {}
        const newFlowRates = {}

        directions.forEach((dir) => {
          // If light is red, vehicles accumulate
          if (prev.trafficLights[dir] === "red") {
            newValues[dir] = prev[dir] + Math.floor(Math.random() * 2)
          }
          // If light is yellow, vehicles stay the same
          else if (prev.trafficLights[dir] === "yellow") {
            newValues[dir] = prev[dir]
          }
          // If light is green, vehicles decrease
          else if (prev.trafficLights[dir] === "green") {
            // If prioritized, decrease traffic in that direction more rapidly
            if (dir === prioritizedDirection) {
              newValues[dir] = Math.max(0, prev[dir] - (Math.floor(Math.random() * 3) + 2))
            } else {
              newValues[dir] = Math.max(0, prev[dir] - (Math.floor(Math.random() * 2) + 1))
            }
          }

          // Calculate hourly flow rates
          newFlowRates[dir] = calculateHourlyRate(newValues[dir])
        })

        const newTotal = newValues.north + newValues.south + newValues.east + newValues.west

        // Update history for charts
        const newHistory = [
          ...prev.history.slice(1),
          {
            north: newValues.north,
            south: newValues.south,
            east: newValues.east,
            west: newValues.west,
          },
        ]

        return {
          ...prev,
          north: newValues.north,
          south: newValues.south,
          east: newValues.east,
          west: newValues.west,
          totalVehicles: newTotal,
          flowRates: newFlowRates,
          prioritizedDirection: prioritizedDirection,
          history: newHistory,
        }
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Calculate hourly rate based on current count
  const calculateHourlyRate = (count) => {
    // Simulate hourly rate (count * random factor * 3600 seconds)
    return Math.round(count * (1 + Math.random() * 0.5) * 3.6)
  }

  const addVehicle = (direction) => {
    setTrafficData((prev) => {
      const newCount = prev[direction] + 1
      return {
        ...prev,
        [direction]: newCount,
        totalVehicles: prev.totalVehicles + 1,
        flowRates: {
          ...prev.flowRates,
          [direction]: calculateHourlyRate(newCount),
        },
      }
    })
  }

  const changeTrafficLight = (direction, color) => {
    // Stop automatic cycle when manually changing lights
    if (trafficCycle.active) {
      setTrafficCycle((prev) => ({
        ...prev,
        active: false,
      }))
    }

    setTrafficData((prev) => {
      // If emergency is active, only allow changes to emergency direction
      if (prev.emergencyActive && direction !== prev.emergencyDirection) {
        return prev
      }

      const newLights = { ...prev.trafficLights }
      newLights[direction] = color

      return {
        ...prev,
        trafficLights: newLights,
      }
    })
  }

  const toggleTrafficCycle = () => {
    if (trafficData.emergencyActive) return

    setTrafficCycle((prev) => {
      if (!prev.active) {
        // Starting the cycle - set north to green initially
        setTrafficData((tData) => ({
          ...tData,
          trafficLights: {
            north: "green",
            south: "red",
            east: "red",
            west: "red",
          },
        }))
      }

      return {
        ...prev,
        active: !prev.active,
        timer: 30,
        yellowTimer: 0,
        currentDirection: "north",
      }
    })
  }

  const activateEmergency = (direction) => {
    // Stop automatic cycle
    setTrafficCycle((prev) => ({
      ...prev,
      active: false,
    }))

    setTrafficData((prev) => {
      // Set all traffic lights to red except the emergency direction
      const newLights = {
        north: "red",
        south: "red",
        east: "red",
        west: "red",
      }
      newLights[direction] = "green"

      return {
        ...prev,
        emergencyActive: true,
        emergencyDirection: direction,
        trafficLights: newLights,
      }
    })
    setShowEmergencyModal(false)
  }

  const clearEmergency = () => {
    setTrafficData((prev) => ({
      ...prev,
      emergencyActive: false,
      emergencyDirection: "",
    }))
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
        <Car className="h-6 w-6" />
        <h1 className="text-xl font-semibold">Real-Time Smart Traffic Management System</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card
            className={`${trafficData.emergencyDirection === "north" ? "border-red-500 bg-red-50 dark:bg-red-950" : ""}
                       ${trafficData.prioritizedDirection === "north" ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-950" : ""}`}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">North Traffic</CardTitle>
              <ArrowUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{trafficData.north} vehicles</div>
              <div className="text-sm text-muted-foreground mt-1">
                Flow rate: {trafficData.flowRates.north} vehicles/hour
              </div>

              {/* Traffic Light */}
              <div className="mt-4 flex items-center justify-center">
                <TrafficLight currentColor={trafficData.trafficLights.north} />
              </div>

              {/* Traffic Light Controls */}
              <div className="mt-4 flex items-center justify-between gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-red-100 hover:bg-red-200 text-red-700"
                  onClick={() => changeTrafficLight("north", "red")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "north"}
                >
                  Red
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-700"
                  onClick={() => changeTrafficLight("north", "yellow")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "north"}
                >
                  Yellow
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-green-100 hover:bg-green-200 text-green-700"
                  onClick={() => changeTrafficLight("north", "green")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "north"}
                >
                  Green
                </Button>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <Button size="sm" variant="outline" onClick={() => addVehicle("north")}>
                  <Plus className="mr-1 h-4 w-4" /> Add Vehicle
                </Button>
              </div>

              {trafficData.prioritizedDirection === "north" && (
                <div className="mt-2 text-xs text-yellow-600 dark:text-yellow-400 flex items-center">
                  <AlertTriangle className="h-3 w-3 mr-1" /> High traffic - prioritized
                </div>
              )}

              {trafficCycle.active && trafficCycle.currentDirection === "north" && (
                <div className="mt-2 text-xs text-blue-600 dark:text-blue-400">
                  Green time remaining: {trafficCycle.timer}s
                </div>
              )}
              {trafficCycle.active && trafficCycle.yellowTimer > 0 && trafficData.trafficLights.north === "yellow" && (
                <div className="mt-2 text-xs text-yellow-600 dark:text-yellow-400">
                  Yellow time remaining: {trafficCycle.yellowTimer}s
                </div>
              )}
            </CardContent>
          </Card>

          <Card
            className={`${trafficData.emergencyDirection === "south" ? "border-red-500 bg-red-50 dark:bg-red-950" : ""}
                       ${trafficData.prioritizedDirection === "south" ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-950" : ""}`}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">South Traffic</CardTitle>
              <ArrowDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{trafficData.south} vehicles</div>
              <div className="text-sm text-muted-foreground mt-1">
                Flow rate: {trafficData.flowRates.south} vehicles/hour
              </div>

              {/* Traffic Light */}
              <div className="mt-4 flex items-center justify-center">
                <TrafficLight currentColor={trafficData.trafficLights.south} />
              </div>

              {/* Traffic Light Controls */}
              <div className="mt-4 flex items-center justify-between gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-red-100 hover:bg-red-200 text-red-700"
                  onClick={() => changeTrafficLight("south", "red")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "south"}
                >
                  Red
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-700"
                  onClick={() => changeTrafficLight("south", "yellow")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "south"}
                >
                  Yellow
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-green-100 hover:bg-green-200 text-green-700"
                  onClick={() => changeTrafficLight("south", "green")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "south"}
                >
                  Green
                </Button>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <Button size="sm" variant="outline" onClick={() => addVehicle("south")}>
                  <Plus className="mr-1 h-4 w-4" /> Add Vehicle
                </Button>
              </div>

              {trafficData.prioritizedDirection === "south" && (
                <div className="mt-2 text-xs text-yellow-600 dark:text-yellow-400 flex items-center">
                  <AlertTriangle className="h-3 w-3 mr-1" /> High traffic - prioritized
                </div>
              )}

              {trafficCycle.active && trafficCycle.currentDirection === "south" && (
                <div className="mt-2 text-xs text-blue-600 dark:text-blue-400">
                  Green time remaining: {trafficCycle.timer}s
                </div>
              )}
              {trafficCycle.active && trafficCycle.yellowTimer > 0 && trafficData.trafficLights.south === "yellow" && (
                <div className="mt-2 text-xs text-yellow-600 dark:text-yellow-400">
                  Yellow time remaining: {trafficCycle.yellowTimer}s
                </div>
              )}
            </CardContent>
          </Card>

          <Card
            className={`${trafficData.emergencyDirection === "east" ? "border-red-500 bg-red-50 dark:bg-red-950" : ""}
                       ${trafficData.prioritizedDirection === "east" ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-950" : ""}`}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">East Traffic</CardTitle>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{trafficData.east} vehicles</div>
              <div className="text-sm text-muted-foreground mt-1">
                Flow rate: {trafficData.flowRates.east} vehicles/hour
              </div>

              {/* Traffic Light */}
              <div className="mt-4 flex items-center justify-center">
                <TrafficLight currentColor={trafficData.trafficLights.east} />
              </div>

              {/* Traffic Light Controls */}
              <div className="mt-4 flex items-center justify-between gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-red-100 hover:bg-red-200 text-red-700"
                  onClick={() => changeTrafficLight("east", "red")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "east"}
                >
                  Red
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-700"
                  onClick={() => changeTrafficLight("east", "yellow")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "east"}
                >
                  Yellow
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-green-100 hover:bg-green-200 text-green-700"
                  onClick={() => changeTrafficLight("east", "green")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "east"}
                >
                  Green
                </Button>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <Button size="sm" variant="outline" onClick={() => addVehicle("east")}>
                  <Plus className="mr-1 h-4 w-4" /> Add Vehicle
                </Button>
              </div>

              {trafficData.prioritizedDirection === "east" && (
                <div className="mt-2 text-xs text-yellow-600 dark:text-yellow-400 flex items-center">
                  <AlertTriangle className="h-3 w-3 mr-1" /> High traffic - prioritized
                </div>
              )}

              {trafficCycle.active && trafficCycle.currentDirection === "east" && (
                <div className="mt-2 text-xs text-blue-600 dark:text-blue-400">
                  Green time remaining: {trafficCycle.timer}s
                </div>
              )}
              {trafficCycle.active && trafficCycle.yellowTimer > 0 && trafficData.trafficLights.east === "yellow" && (
                <div className="mt-2 text-xs text-yellow-600 dark:text-yellow-400">
                  Yellow time remaining: {trafficCycle.yellowTimer}s
                </div>
              )}
            </CardContent>
          </Card>

          <Card
            className={`${trafficData.emergencyDirection === "west" ? "border-red-500 bg-red-50 dark:bg-red-950" : ""}
                       ${trafficData.prioritizedDirection === "west" ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-950" : ""}`}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">West Traffic</CardTitle>
              <ArrowLeft className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{trafficData.west} vehicles</div>
              <div className="text-sm text-muted-foreground mt-1">
                Flow rate: {trafficData.flowRates.west} vehicles/hour
              </div>

              {/* Traffic Light */}
              <div className="mt-4 flex items-center justify-center">
                <TrafficLight currentColor={trafficData.trafficLights.west} />
              </div>

              {/* Traffic Light Controls */}
              <div className="mt-4 flex items-center justify-between gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-red-100 hover:bg-red-200 text-red-700"
                  onClick={() => changeTrafficLight("west", "red")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "west"}
                >
                  Red
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-700"
                  onClick={() => changeTrafficLight("west", "yellow")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "west"}
                >
                  Yellow
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-green-100 hover:bg-green-200 text-green-700"
                  onClick={() => changeTrafficLight("west", "green")}
                  disabled={trafficData.emergencyActive && trafficData.emergencyDirection !== "west"}
                >
                  Green
                </Button>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <Button size="sm" variant="outline" onClick={() => addVehicle("west")}>
                  <Plus className="mr-1 h-4 w-4" /> Add Vehicle
                </Button>
              </div>

              {trafficData.prioritizedDirection === "west" && (
                <div className="mt-2 text-xs text-yellow-600 dark:text-yellow-400 flex items-center">
                  <AlertTriangle className="h-3 w-3 mr-1" /> High traffic - prioritized
                </div>
              )}

              {trafficCycle.active && trafficCycle.currentDirection === "west" && (
                <div className="mt-2 text-xs text-blue-600 dark:text-blue-400">
                  Green time remaining: {trafficCycle.timer}s
                </div>
              )}
              {trafficCycle.active && trafficCycle.yellowTimer > 0 && trafficData.trafficLights.west === "yellow" && (
                <div className="mt-2 text-xs text-yellow-600 dark:text-yellow-400">
                  Yellow time remaining: {trafficCycle.yellowTimer}s
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle>Traffic Flow Visualization</CardTitle>
              <CardDescription>Real-time traffic data from all directions</CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
              <TrafficChart data={trafficData.history} />
            </CardContent>
          </Card>

          <Card className="col-span-3">
            <CardHeader>
              <CardTitle>Traffic Analytics</CardTitle>
              <CardDescription>Flow rates for each direction</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ArrowUp className="h-4 w-4" />
                    <span>North Flow Rate</span>
                  </div>
                  <div className="font-medium">{trafficData.flowRates.north} vehicles/hour</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ArrowDown className="h-4 w-4" />
                    <span>South Flow Rate</span>
                  </div>
                  <div className="font-medium">{trafficData.flowRates.south} vehicles/hour</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ArrowRight className="h-4 w-4" />
                    <span>East Flow Rate</span>
                  </div>
                  <div className="font-medium">{trafficData.flowRates.east} vehicles/hour</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    <span>West Flow Rate</span>
                  </div>
                  <div className="font-medium">{trafficData.flowRates.west} vehicles/hour</div>
                </div>
                <div className="pt-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">Total Vehicles</div>
                    <div className="text-xl font-bold">{trafficData.totalVehicles}</div>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground text-right">
                  Last updated: {trafficData.lastAnalyticsUpdate.toLocaleTimeString()}
                  <br />
                  <span>(Analytics update every 5 minutes)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>System Controls</CardTitle>
              <CardDescription>Manage traffic flow and emergency situations</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="traffic">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="traffic">Traffic Controls</TabsTrigger>
                  <TabsTrigger value="emergency">Emergency Controls</TabsTrigger>
                  <TabsTrigger value="analytics">System Status</TabsTrigger>
                </TabsList>

                <TabsContent value="traffic" className="space-y-4">
                  <div className="flex flex-col gap-4 pt-2">
                    <div className="rounded-lg border p-4">
                      <h3 className="text-lg font-semibold mb-2">Automatic Traffic Light Cycle</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Enable automatic traffic light cycling to simulate a real traffic system. The cycle follows a
                        standard pattern: North → East → South → West.
                      </p>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm font-medium">Status: </span>
                          <span className={`text-sm ${trafficCycle.active ? "text-green-500" : "text-red-500"}`}>
                            {trafficCycle.active ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <Button
                          onClick={toggleTrafficCycle}
                          disabled={trafficData.emergencyActive}
                          variant={trafficCycle.active ? "destructive" : "default"}
                        >
                          {trafficCycle.active ? "Stop Cycle" : "Start Cycle"}
                        </Button>
                      </div>

                      {trafficCycle.active && (
                        <div className="mt-4 text-sm">
                          <div className="flex justify-between">
                            <span>Current direction:</span>
                            <span className="font-medium capitalize">{trafficCycle.currentDirection}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Time remaining:</span>
                            <span className="font-medium">
                              {trafficCycle.yellowTimer > 0
                                ? `${trafficCycle.yellowTimer}s (Yellow)`
                                : `${trafficCycle.timer}s (Green)`}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="rounded-lg border p-4">
                      <h3 className="text-lg font-semibold mb-2">High Traffic Management</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        When a direction experiences high traffic (over 20 vehicles), the system will prioritize that
                        direction to clear congestion.
                      </p>

                      {trafficData.prioritizedDirection ? (
                        <div className="rounded-lg border border-yellow-500 bg-yellow-50 p-3 dark:bg-yellow-950">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                            <span className="font-medium text-yellow-700 dark:text-yellow-400 capitalize">
                              {trafficData.prioritizedDirection} direction prioritized
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-yellow-600 dark:text-yellow-400">
                            System is collaboratively managing traffic to clear congestion from the{" "}
                            {trafficData.prioritizedDirection} direction.
                          </p>
                        </div>
                      ) : (
                        <div className="text-sm text-green-600 dark:text-green-400 flex items-center">
                          <div className="h-3 w-3 rounded-full bg-green-500 mr-2"></div>
                          Traffic flow is balanced across all directions
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="emergency" className="space-y-4">
                  <div className="flex flex-col gap-2 pt-2">
                    {trafficData.emergencyActive ? (
                      <div className="rounded-lg border border-red-500 bg-red-50 p-4 dark:bg-red-950">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-red-500" />
                          <h3 className="text-lg font-semibold text-red-700 dark:text-red-300">
                            Emergency Active:{" "}
                            {trafficData.emergencyDirection.charAt(0).toUpperCase() +
                              trafficData.emergencyDirection.slice(1)}
                          </h3>
                        </div>
                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                          Priority given to emergency vehicles from the {trafficData.emergencyDirection} direction. All
                          other directions have been stopped with red lights.
                        </p>
                        <Button variant="destructive" className="mt-4" onClick={clearEmergency}>
                          Clear Emergency
                        </Button>
                      </div>
                    ) : (
                      <div>
                        <p className="mb-4 text-sm text-muted-foreground">
                          Activate emergency mode to prioritize traffic flow for emergency vehicles. This will stop
                          traffic from all other directions by setting their lights to red.
                        </p>
                        <Button onClick={() => setShowEmergencyModal(true)}>
                          <Truck className="mr-2 h-4 w-4" /> Declare Emergency
                        </Button>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="analytics">
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="rounded-lg border p-3">
                        <div className="text-sm font-medium text-muted-foreground">System Status</div>
                        <div className="flex items-center gap-2 pt-1">
                          <div className="h-3 w-3 rounded-full bg-green-500"></div>
                          <div className="font-medium">Operational</div>
                        </div>
                      </div>
                      <div className="rounded-lg border p-3">
                        <div className="text-sm font-medium text-muted-foreground">Update Frequency</div>
                        <div className="flex items-center gap-2 pt-1">
                          <Activity className="h-4 w-4 text-muted-foreground" />
                          <div className="font-medium">5 minutes</div>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-lg border p-3">
                      <div className="text-sm font-medium text-muted-foreground">Traffic Density</div>
                      <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-2 rounded-full bg-green-500"
                          style={{
                            width: `${Math.min(100, (trafficData.totalVehicles / 100) * 100)}%`,
                            backgroundColor:
                              trafficData.totalVehicles > 50
                                ? trafficData.totalVehicles > 80
                                  ? "#ef4444"
                                  : "#f59e0b"
                                : "#22c55e",
                          }}
                        ></div>
                      </div>
                      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                        <div>Low</div>
                        <div>Medium</div>
                        <div>High</div>
                      </div>
                    </div>
                    {trafficData.prioritizedDirection && (
                      <div className="rounded-lg border border-yellow-500 bg-yellow-50 p-3 dark:bg-yellow-950">
                        <div className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
                          High Traffic Alert
                        </div>
                        <div className="mt-1 text-sm text-yellow-600 dark:text-yellow-400">
                          System is prioritizing traffic from the {trafficData.prioritizedDirection} direction due to
                          high volume.
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </main>

      <EmergencyModal
        isOpen={showEmergencyModal}
        onClose={() => setShowEmergencyModal(false)}
        onActivate={activateEmergency}
      />
    </div>
  )
}
