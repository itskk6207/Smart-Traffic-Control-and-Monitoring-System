package com.traffic.management;

import java.util.*;
import java.util.concurrent.*;

/*
 * Smart Traffic Control and Monitoring System
 * Improved Version with:
 * - Auto Traffic Simulation
 * - Manual Signal Control
 * - Emergency Mode
 * - High Traffic Detection
 * - Real-time Updates
 */

public class TrafficManagementSystem {

    private final Map<Direction, Integer> trafficCounts;
    private final Map<Direction, Boolean> trafficLights;
    private final List<TrafficRecord> trafficHistory;

    private final Random random;
    private final ScheduledExecutorService scheduler;

    private boolean emergencyMode;
    private Direction emergencyDirection;

    private boolean manualMode;

    private Direction prioritizedDirection;

    private final List<TrafficUpdateListener> listeners;

    public TrafficManagementSystem() {

        trafficCounts = new HashMap<>();
        trafficLights = new HashMap<>();
        trafficHistory = new ArrayList<>();

        listeners = new ArrayList<>();

        random = new Random();

        scheduler = Executors.newScheduledThreadPool(1);

        emergencyMode = false;
        emergencyDirection = null;

        manualMode = false;

        prioritizedDirection = null;

        initializeSystem();

        startTrafficSimulation();
    }

    /**
     * Initialize traffic counts and signals
     */
    private void initializeSystem() {

        for (Direction direction : Direction.values()) {

            // Random starting traffic
            trafficCounts.put(direction, random.nextInt(50) + 20);

            // NORTH starts GREEN
            if (direction == Direction.NORTH) {
                trafficLights.put(direction, true);
            } else {
                trafficLights.put(direction, false);
            }
        }
    }

    /**
     * Starts automatic simulation
     */
    private void startTrafficSimulation() {

        scheduler.scheduleAtFixedRate(() -> {

            updateTrafficCounts();

            checkForHighTraffic();

            notifyListeners();

        }, 0, 1, TimeUnit.SECONDS);
    }

    /**
     * Simulate traffic movement
     */
    private void updateTrafficCounts() {

        for (Direction direction : Direction.values()) {

            boolean isGreen = trafficLights.get(direction);

            // Red signal = traffic increases
            if (!isGreen) {

                int increase = random.nextInt(5) + 1;

                trafficCounts.put(
                        direction,
                        trafficCounts.get(direction) + increase
                );
            }

            // Green signal = traffic decreases
            else {

                int decrease = random.nextInt(5) + 1;

                trafficCounts.put(
                        direction,
                        Math.max(
                                0,
                                trafficCounts.get(direction) - decrease
                        )
                );
            }

            // Emergency mode clears traffic faster
            if (emergencyMode && direction == emergencyDirection) {

                int current = trafficCounts.get(direction);

                trafficCounts.put(
                        direction,
                        Math.max(0, current - 10)
                );
            }
        }

        saveTrafficHistory();
    }

    /**
     * Save traffic history
     */
    private void saveTrafficHistory() {

        TrafficRecord record = new TrafficRecord(
                trafficCounts.get(Direction.NORTH),
                trafficCounts.get(Direction.SOUTH),
                trafficCounts.get(Direction.EAST),
                trafficCounts.get(Direction.WEST)
        );

        trafficHistory.add(record);

        // Keep only last 60 records
        if (trafficHistory.size() > 60) {
            trafficHistory.remove(0);
        }
    }

    /**
     * Automatically prioritize high traffic
     */
    private void checkForHighTraffic() {

        // Skip if manual mode enabled
        if (manualMode) {
            return;
        }

        // Skip during emergency mode
        if (emergencyMode) {
            return;
        }

        Direction highestDirection = null;

        int highestCount = 0;

        for (Direction direction : Direction.values()) {

            int count = trafficCounts.get(direction);

            if (count > highestCount) {

                highestCount = count;

                highestDirection = direction;
            }
        }

        prioritizedDirection = highestDirection;

        // Set highest traffic direction GREEN
        for (Direction direction : Direction.values()) {

            trafficLights.put(
                    direction,
                    direction == prioritizedDirection
            );
        }
    }

    /**
     * Manual traffic signal control
     */
    public void setTrafficLight(Direction direction, boolean isGreen) {

        // Enable manual mode automatically
        manualMode = true;

        if (isGreen) {

            // Only one GREEN at a time
            for (Direction dir : Direction.values()) {
                trafficLights.put(dir, false);
            }
        }

        trafficLights.put(direction, isGreen);

        notifyListeners();
    }

    /**
     * Enable manual mode
     */
    public void enableManualMode() {
        manualMode = true;
    }

    /**
     * Disable manual mode
     */
    public void disableManualMode() {
        manualMode = false;
    }

    /**
     * Add vehicle manually
     */
    public void addVehicle(Direction direction) {

        trafficCounts.put(
                direction,
                trafficCounts.get(direction) + 1
        );

        notifyListeners();
    }

    /**
     * Emergency vehicle handling
     */
    public void activateEmergency(Direction direction) {

        emergencyMode = true;

        emergencyDirection = direction;

        // All RED except emergency direction
        for (Direction dir : Direction.values()) {

            trafficLights.put(
                    dir,
                    dir == direction
            );
        }

        notifyListeners();
    }

    /**
     * Clear emergency
     */
    public void clearEmergency() {

        emergencyMode = false;

        emergencyDirection = null;

        // Return to auto mode
        manualMode = false;

        notifyListeners();
    }

    /**
     * Flow rate calculation
     */
    public Map<String, Integer> calculateFlowRates() {

        Map<String, Integer> flowRates = new HashMap<>();

        for (Direction direction : Direction.values()) {

            int count = trafficCounts.get(direction);

            int hourlyRate = count * (random.nextInt(5) + 5);

            flowRates.put(
                    direction.name().toLowerCase(),
                    hourlyRate
            );
        }

        return flowRates;
    }

    /**
     * Total vehicles
     */
    public int getTotalVehicles() {

        int total = 0;

        for (int count : trafficCounts.values()) {
            total += count;
        }

        return total;
    }

    /**
     * Add listeners
     */
    public void addListener(TrafficUpdateListener listener) {
        listeners.add(listener);
    }

    /**
     * Remove listeners
     */
    public void removeListener(TrafficUpdateListener listener) {
        listeners.remove(listener);
    }

    /**
     * Notify frontend/UI
     */
    private void notifyListeners() {

        Map<String, Boolean> lightStatus = new HashMap<>();

        for (Map.Entry<Direction, Boolean> entry : trafficLights.entrySet()) {

            lightStatus.put(
                    entry.getKey().name().toLowerCase(),
                    entry.getValue()
            );
        }

        String prioritizedDir =
                prioritizedDirection != null
                        ? prioritizedDirection.name().toLowerCase()
                        : "";

        TrafficData data = new TrafficData(

                trafficCounts.get(Direction.NORTH),
                trafficCounts.get(Direction.SOUTH),
                trafficCounts.get(Direction.EAST),
                trafficCounts.get(Direction.WEST),

                emergencyMode,

                emergencyDirection != null
                        ? emergencyDirection.name().toLowerCase()
                        : "",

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
     * Shutdown system
     */
    public void shutdown() {
        scheduler.shutdown();
    }
}