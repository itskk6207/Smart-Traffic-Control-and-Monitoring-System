package com.traffic.management;

/**
 * Class representing a historical traffic record
 */
public class TrafficRecord {
    private final int north;
    private final int south;
    private final int east;
    private final int west;
    private final long timestamp;

    public TrafficRecord(int north, int south, int east, int west) {
        this.north = north;
        this.south = south;
        this.east = east;
        this.west = west;
        this.timestamp = System.currentTimeMillis();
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

    public long getTimestamp() {
        return timestamp;
    }
}
