package com.traffic.management;

/**
 * Main class to start the Traffic Management System
 */
public class Main {
    public static void main(String[] args) {
        System.out.println("Starting Real-Time Smart Traffic Management System...");
        
        // Initialize the traffic management system
        TrafficManagementSystem trafficSystem = new TrafficManagementSystem();
        
        // Initialize the WebSocket server for real-time communication with the frontend
        WebSocketServer webSocketServer = new WebSocketServer(trafficSystem);
        
        // Add some initial traffic for demonstration
        trafficSystem.addVehicle(Direction.NORTH);
        trafficSystem.addVehicle(Direction.NORTH);
        trafficSystem.addVehicle(Direction.SOUTH);
        trafficSystem.addVehicle(Direction.EAST);
        trafficSystem.addVehicle(Direction.WEST);
        trafficSystem.addVehicle(Direction.WEST);
        
        System.out.println("Traffic Management System is running...");
        
        // Keep the application running
        // In a real application, this would be handled by a proper server framework
        Runtime.getRuntime().addShutdownHook(new Thread(() -> {
            System.out.println("Shutting down Traffic Management System...");
            trafficSystem.shutdown();
            System.out.println("Traffic Management System stopped.");
        }));
    }
}
