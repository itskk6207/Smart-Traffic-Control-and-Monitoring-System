package com.traffic.management;

/**
 * This class would implement a WebSocket server to send real-time updates to the frontend
 * In a real implementation, this would use a library like Java WebSockets or Spring WebSocket
 */
public class WebSocketServer implements TrafficUpdateListener {
    private final TrafficManagementSystem trafficSystem;
    
    public WebSocketServer(TrafficManagementSystem trafficSystem) {
        this.trafficSystem = trafficSystem;
        this.trafficSystem.addListener(this);
        
        // In a real implementation, this would initialize the WebSocket server
        initializeWebSocketServer();
    }
    
    private void initializeWebSocketServer() {
        // Initialize WebSocket server
        System.out.println("WebSocket server initialized");
    }
    
    @Override
    public void onTrafficUpdate(TrafficData data) {
        // Convert traffic data to JSON and send to connected clients
        String json = convertToJson(data);
        broadcastToClients(json);
    }
    
    private String convertToJson(TrafficData data) {
        // In a real implementation, this would use a JSON library like Jackson or Gson
        StringBuilder json = new StringBuilder();
        json.append("{");
        json.append("\"north\":").append(data.getNorth()).append(",");
        json.append("\"south\":").append(data.getSouth()).append(",");
        json.append("\"east\":").append(data.getEast()).append(",");
        json.append("\"west\":").append(data.getWest()).append(",");
        json.append("\"emergencyActive\":").append(data.isEmergencyActive()).append(",");
        json.append("\"emergencyDirection\":\"").append(data.getEmergencyDirection()).append("\",");
        json.append("\"totalVehicles\":").append(data.getTotalVehicles()).append(",");
        
        // Add flow rates
        json.append("\"flowRates\":{");
        for (Map.Entry<String, Double> entry : data.getFlowRates().entrySet()) {
            json.append("\"").append(entry.getKey()).append("\":").append(entry.getValue()).append(",");
        }
        // Remove trailing comma
        if (!data.getFlowRates().isEmpty()) {
            json.setLength(json.length() - 1);
        }
        json.append("}");
        
        json.append("}");
        return json.toString();
    }
    
    private void broadcastToClients(String message) {
        // In a real implementation, this would send the message to all connected WebSocket clients
        System.out.println("Broadcasting to clients: " + message);
    }
    
    public void shutdown() {
        // Clean up resources
        trafficSystem.removeListener(this);
    }
}
