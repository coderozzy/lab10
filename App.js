import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Button, Image, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';
import { Ionicons } from '@expo/vector-icons';

const SAVE_FILE_URI = FileSystem.documentDirectory + 'lab10_savegame.json';

export default function App() {
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [currentScreen, setCurrentScreen] = useState('Home');
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
  }, []);

  const saveGame = async () => {
    try {
      setLoading(true);
      const gameState = {
        xp,
        level,
        currentScreen,
        inventory
      };

      const jsonStr = JSON.stringify(gameState, null, 2);
      await FileSystem.writeAsStringAsync(SAVE_FILE_URI, jsonStr);
      Alert.alert("Success", "Game progress saved successfully!");
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to save game.");
    } finally {
      setLoading(false);
    }
  };

  const loadGame = async () => {
    try {
      setLoading(true);
      const fileInfo = await FileSystem.getInfoAsync(SAVE_FILE_URI);
      if (!fileInfo.exists) {
        Alert.alert("Info", "No save file found.");
        return;
      }

      const jsonStr = await FileSystem.readAsStringAsync(SAVE_FILE_URI);
      const gameState = JSON.parse(jsonStr);

      setXp(gameState.xp || 0);
      setLevel(gameState.level || 1);
      setCurrentScreen(gameState.currentScreen || 'Home');
      setInventory(gameState.inventory || []);

      Alert.alert("Success", "Game loaded!");
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to load game. File might be corrupted.");
    } finally {
      setLoading(false);
    }
  };

  const downloadWeapon = async () => {
    try {
      setLoading(true);

      const newWeaponStats = {
        name: "Epic Sword of Coding",
        damage: 50 + Math.floor(Math.random() * 50),
      };

      const fileName = `weapon_${Date.now()}.png`;
      const localImageUri = FileSystem.documentDirectory + fileName;

      const remoteImageUrl = 'https://dummyimage.com/300x300/2c3e50/ffffff.png&text=Epic+Sword';

      const downloadRes = await FileSystem.downloadAsync(
        remoteImageUrl,
        localImageUri
      );

      console.log('Download status:', downloadRes.status);

      if (downloadRes.status !== 200) {
        throw new Error(`Failed to download image (Status: ${downloadRes.status})`);
      }

      const newWeapon = {
        ...newWeaponStats,
        imageUri: localImageUri,
        id: Date.now().toString()
      };

      setInventory(prev => [...prev, newWeapon]);

      Alert.alert("Loot Acquired!", `You received: ${newWeapon.name}`);

    } catch (error) {
      console.error('Download error:', error);
      Alert.alert("Error", "Failed to download weapon. Check internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const gainXp = () => {
    const newXp = xp + 10;
    setXp(newXp);
    if (Math.floor(newXp / 100) > level - 1) {
      setLevel(level + 1);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />

      <View style={styles.header}>
        <Text style={styles.title}>Lab 10 RPG</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Ionicons name="flash" size={24} color="#f1c40f" />
          <Text style={styles.statText}>Level: {level}</Text>
        </View>
        <View style={styles.statBox}>
          <Ionicons name="ribbon" size={24} color="#3498db" />
          <Text style={styles.statText}>XP: {xp}</Text>
        </View>
      </View>

      <View style={styles.mainContent}>
        <Text style={styles.sectionTitle}>Current Location: {currentScreen}</Text>
        <Button title="Explore (Gain XP)" onPress={gainXp} />

        <Text style={styles.sectionTitle}>Inventory ({inventory.length})</Text>
        {inventory.length === 0 ? (
          <Text style={styles.emptyText}>No weapons yet. Download one!</Text>
        ) : (
          <ScrollView horizontal style={styles.inventoryList} showsHorizontalScrollIndicator={false}>
            {inventory.map((item) => (
              <View key={item.id} style={styles.card}>
                <Image source={{ uri: item.imageUri }} style={styles.cardImage} resizeMode="contain" />
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardStat}>DMG: {item.damage}</Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.btn} onPress={saveGame} disabled={loading}>
          <Ionicons name="save-outline" size={20} color="white" />
          <Text style={styles.btnText}>Save</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.btn} onPress={loadGame} disabled={loading}>
          <Ionicons name="cloud-download-outline" size={20} color="white" />
          <Text style={styles.btnText}>Load</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.btn, styles.btnBlue]} onPress={downloadWeapon} disabled={loading}>
          <Ionicons name="cloud-download" size={20} color="white" />
          <Text style={styles.btnText}>Get Weapon</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginTop: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  statBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statText: {
    fontSize: 18,
    fontWeight: '600',
  },
  mainContent: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyText: {
    fontStyle: 'italic',
    color: '#888',
    marginTop: 10,
    textAlign: 'center',
  },
  inventoryList: {
    marginTop: 10,
    height: 160,
  },
  card: {
    width: 120,
    height: 150,
    backgroundColor: '#f4f4f4',
    borderRadius: 8,
    marginRight: 10,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ddd'
  },
  cardImage: {
    width: 60,
    height: 60,
    marginBottom: 8,
  },
  cardTitle: {
    fontWeight: 'bold',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 4,
  },
  cardStat: {
    fontSize: 10,
    color: '#e74c3c',
    fontWeight: 'bold',
  },
  controls: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fafafa'
  },
  btn: {
    flexDirection: 'row',
    backgroundColor: '#27ae60',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    gap: 6,
    minWidth: 90,
    justifyContent: 'center',
  },
  btnBlue: {
    backgroundColor: '#2980b9',
  },
  btnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
