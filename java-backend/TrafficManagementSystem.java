package com.traffic.management;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.ArrayList;
import java.util.List;

/**
 * Main class for the Traffic Management System
 * This would be the core Java backend that powers the system
 */
public class TrafficManagementSystem {
    private final Map<Direction, Integer> trafficCounts;
    private final Map<Direction, Boolean> trafficLights; // true = green, false = red
    private final List<TrafficRecord> trafficHistory;
    private final Random random;
    private boolean emergencyMode;
    private Direction emergencyDirection;
    private Direction prioritizedDirection;
    private final ScheduledExecutorService scheduler;
    private final List<TrafficUpdateListener> listeners;

    public TrafficManagementSystem() {
        trafficCounts = new HashMap<>();
        trafficLights = new HashMap<>();
        trafficHistory = new ArrayList<>();
        random = new Random();
        emergencyMode = false;
        emergencyDirection = null;
        prioritizedDirection = null;
        scheduler = Executors.newScheduledThreadPool(1);
        listeners = new ArrayList<>();

        // Initialize traffic counts and lights
        for (Direction direction : Direction.values()) {
            trafficCounts.put(direction, 0);
            trafficLights.put(direction, false); // All lights start as red
        }

        // Start the automatic traffic simulation
        startTrafficSimulation();
    }

    /**
     * Starts the traffic simulation that runs every second
     */
    private void startTrafficSimulation() {
        scheduler.scheduleAtFixedRate(() -> {
            updateTrafficCounts();
            checkForHighTraffic();
            notifyListeners();
        }, 0, 1, TimeUnit.SECONDS);
    }

    /**
     * Updates the traffic counts based on simulation logic
     */
    private void updateTrafficCounts() {
        for (Direction direction : Direction.values()) {
            // Skip if traffic light is red and not in emergency mode
            if (!trafficLights.get(direction) && !(emergencyMode && direction == emergencyDirection)) {
                continue;
            }

            // If emergency mode is active, prioritize the emergency direction
            if (emergencyMode && direction == emergencyDirection) {
                // Decrease traffic in emergency direction more rapidly
                int decrease = random.nextInt(3) + 2;
                int currentCount = trafficCounts.get(direction);
                trafficCounts.put(direction, Math.max(0, currentCount - decrease));
            }
            // If there's a prioritized direction due to high traffic
            else if (prioritizedDirection != null && direction == prioritizedDirection) {
                // Decrease traffic in prioritized direction more rapidly
                int decrease = random.nextInt(3) + 1;
                int currentCount = trafficCounts.get(direction);
                trafficCounts.put(direction, Math.max(0, currentCount - decrease));
            }
            // Normal traffic flow simulation
            else {
                int change = random.nextInt(3);
                int currentCount = trafficCounts.get(direction);

                // 60% chance of increase, 40% chance of decrease
                if (random.nextDouble() < 0.6) {
                    trafficCounts.put(direction, currentCount + change);
                } else {
                    trafficCounts.put(direction, Math.max(0, currentCount - change));
                }
            }
        }

        // Add current state to history
        TrafficRecord record = new TrafficRecord(
                trafficCounts.get(Direction.NORTH),
                trafficCounts.get(Direction.SOUTH),
                trafficCounts.get(Direction.EAST),
                trafficCounts.get(Direction.WEST)
        );

        trafficHistory.add(record);

        // Keep only the last 60 records (1 minute of data)
        if (trafficHistory.size() > 60) {
            trafficHistory.remove(0);
        }
    }

    /**
     * Checks for high traffic in any direction and prioritizes it
     */
    private void checkForHighTraffic() {
        if (emergencyMode) {
            // Don't change prioritization during emergency
            return;
        }

        Direction highestTrafficDirection = null;
        int highestTrafficCount = 0;
        int threshold = 20; // Threshold for high traffic

        for (Direction direction : Direction.values()) {
            int count = trafficCounts.get(direction);
            if (count > threshold && count > highestTrafficCount) {
                highestTrafficCount = count;
                highestTrafficDirection = direction;
            }
        }

        // Set the prioritized direction
        prioritizedDirection = highestTrafficDirection;

        // If we have a prioritized direction, set its light to green
        if (prioritizedDirection != null) {
            for (Direction direction : Direction.values()) {
                trafficLights.put(direction, direction == prioritizedDirection);
            }
        }
    }

    /**
     * Manually adds a vehicle to a specific direction
     */
    public void addVehicle(Direction direction) {
        trafficCounts.put(direction, trafficCounts.get(direction) + 1);
        notifyListeners();
    }

    /**
     * Sets the traffic light for a direction
     */
    public void setTrafficLight(Direction direction, boolean isGreen) {
        // If in emergency mode, only allow changing the emergency direction
        if (emergencyMode && direction != emergencyDirection) {
            return;
        }

        trafficLights.put(direction, isGreen);
        notifyListeners();
    }

    /**
     * Activates emergency mode for a specific direction
     */
    public void activateEmergency(Direction direction) {
        emergencyMode = true;
        emergencyDirection = direction;

        // Set all lights to red except the emergency direction
        for (Direction dir : Direction.values()) {
            trafficLights.put(dir, dir == direction);
        }

        notifyListeners();
    }

    /**
     * Clears the emergency mode
     */
    public void clearEmergency() {
        emergencyMode = false;
        emergencyDirection = null;

        // Reset traffic  {
        emergencyMode = false;
        emergencyDirection = null;

        // Reset traffic lights to default state
        for (Direction dir : Direction.values()) {
            trafficLights.put(dir, false);
        }

        notifyListeners();
    }

    /**
     * Calculates the flow rates for each direction in vehicles per hour
     */
    public Map<String, Integer> calculateFlowRates() {
        Map<String, Integer> flowRates = new HashMap<>();

        // Calculate hourly rates based on current counts
        // In a real system, this would use historical data for more accuracy
        for (Direction direction : Direction.values()) {
            int count = trafficCounts.get(direction);
            // Simulate hourly rate (count * random factor * 3600 seconds)
            int hourlyRate = (int) (count * (1 + random.nextDouble() * 0.5) * 3.6);
            flowRates.put(direction.name().toLowerCase(), hourlyRate);
        }

        return flowRates;
    }

    /**
     * Gets the total number of vehicles in the system
     */
    public int getTotalVehicles() {
        int total = 0;
        for (int count : trafficCounts.values()) {
            total += count;
        }
        return total;
    }

    /**
     * Adds a listener for traffic updates
     */
    public void addListener(TrafficUpdateListener listener) {
        listeners.add(listener);
    }

    /**
     * Removes a listener
     */
    public void removeListener(TrafficUpdateListener listener) {
        listeners.remove(listener);
    }

    /**
     * Notifies all listeners of traffic updates
     */
    private void notifyListeners() {
        Map<String, Boolean> lightStatus = new HashMap<>();
        for (Map.Entry<Direction, Boolean> entry : trafficLights.entrySet()) {
            lightStatus.put(entry.getKey().name().toLowerCase(), entry.getValue());
        }

        String prioritizedDir = prioritizedDirection != null ?
                prioritizedDirection.name().toLowerCase() : "";

        TrafficData data = new TrafficData(
                trafficCounts.get(Direction.NORTH),
                trafficCounts.get(Direction.SOUTH),
                trafficCounts.get(Direction.EAST),
                trafficCounts.get(Direction.WEST),
                emergencyMode,
                emergencyDirection != null ? emergencyDirection.name().toLowerCase() : "",
                calculateFlowRates(),
                lightStatus,
                prioritizedDir,
                new ArrayList<>(trafficHistory)
        );

        for (TrafficUpdateListener listener : listeners) {
            listener.onTrafficUpdate(data);
        }
    }

    /**
     * Shuts down the traffic management system
     */
    public void shutdown() {
        scheduler.shutdown();
    }
}
