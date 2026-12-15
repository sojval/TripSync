package com.example.tripsync.AITripPlanner.Service;

public interface Agent<I,O> {
    String name();
    O execute(I input);
}
