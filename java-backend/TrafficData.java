package com.traffic.management;

import java.util.List;
import java.util.Map;

/**
 * Class representing traffic data at a specific point in time
 */
public class TrafficData {
    private final int north;
    private final int south;
    private final int east;
    private final int west;
    private final boolean emergencyActive;
    private final Direction emergencyDirection;
    private final Map<String, Double> flowRates;
    private final List<TrafficRecord> history;

    public TrafficData(
            int north, 
            int south, 
            int east, 
            int west, 
            boolean emergencyActive, 
            Direction emergencyDirection,
            Map<String, Double> flowRates,
            List<TrafficRecord> history) {
        this.north = north;
        this.south = south;
        this.east = east;
        this.west = west;
        this.emergencyActive = emergencyActive;
        this.emergencyDirection = emergencyDirection;
        this.flowRates = flowRates;
        this.history = history;
    }

    public int getNorth() {
        return north;
    }

    public int getSouth() {
        return south;
    }

    public int getEast() {
        return east;
    }

    public int getWest() {
        return west;
    }

    public boolean isEmergencyActive() {
        return emergencyActive;
    }

    public Direction getEmergencyDirection() {
        return emergencyDirection;
    }

    public Map<String, Double> getFlowRates() {
        return flowRates;
    }

    public List<TrafficRecord> getHistory() {
        return history;
    }

    public int getTotalVehicles() {
        return north + south + east + west;
    }
}
