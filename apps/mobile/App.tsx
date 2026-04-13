import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { io, Socket } from 'socket.io-client';

export default function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const cardNumber = "MV-2026-00458312";

  useEffect(() => {
    // Note: use your machine's local IP address instead of localhost on actual mobile devices
    const newSocket = io('http://localhost:3000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const triggerEmergency = () => {
    if (socket) {
      const payload = {
        cardNumber: cardNumber,
        bpm: Math.floor(Math.random() * (190 - 150 + 1)) + 150, // Simulated high BPM
        impactG: (Math.random() * 5 + 4).toFixed(2), // Simulated high force (4G - 9G)
        timestamp: new Date().toISOString()
      };
      socket.emit('emergency:trigger', payload);
      Alert.alert("Emergency Triggered", "Signal sent to connected hospitals.");
    } else {
      Alert.alert("Error", "Server is not connected.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MediVault Card</Text>
      <Text style={styles.subtitle}>ID: {cardNumber}</Text>
      
      <View style={styles.cardArea}>
        <Text style={styles.cardText}>Digital Health Card</Text>
        <Text style={styles.statusBox}>
          {connected ? "🟢 Online" : "🔴 Offline"}
        </Text>
      </View>

      <TouchableOpacity style={styles.emergencyButton} onPress={triggerEmergency}>
        <Text style={styles.emergencyButtonText}>SIMULATE ACCIDENT</Text>
      </TouchableOpacity>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f4',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
  },
  cardArea: {
    width: '100%',
    height: 200,
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    marginVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#444',
  },
  statusBox: {
    marginTop: 20,
    fontSize: 14,
    color: '#888',
  },
  emergencyButton: {
    marginTop: 40,
    backgroundColor: '#d9534f',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
  },
  emergencyButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  }
});
