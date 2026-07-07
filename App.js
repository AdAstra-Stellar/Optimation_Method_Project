import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';

// Import axios directly or use fetch if axios isn't installed yet
// Using fetch to avoid external dependency issues if possible
export default function App() {
  const [kapasitas, setKapasitas] = useState('100');
  const [budgetPromo, setBudgetPromo] = useState('500000');
  const [diskon, setDiskon] = useState('5000');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleOptimize = async () => {
    setLoading(true);
    try {
      // Assuming testing on an Android Emulator: 10.0.2.2 is the localhost of the host machine
      const response = await fetch('http://10.0.2.2:8000/api/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          kapasitas_produksi_maks: parseInt(kapasitas),
          budget_promo_maks: parseInt(budgetPromo),
          diskon_per_porsi: parseInt(diskon)
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        Alert.alert('Error', data.detail || 'Terjadi kesalahan');
        setResult(null);
      } else {
        setResult(data);
      }
    } catch (err) {
      Alert.alert('Error', 'Gagal terhubung ke server. Pastikan backend berjalan dan IP sesuai.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Optimasi Pempek</Text>
      
      <View style={styles.card}>
        <Text style={styles.label}>Kapasitas Produksi Maksimal</Text>
        <TextInput 
          style={styles.input}
          keyboardType="numeric"
          value={kapasitas}
          onChangeText={setKapasitas}
        />

        <Text style={styles.label}>Budget Promo Maks (Rp)</Text>
        <TextInput 
          style={styles.input}
          keyboardType="numeric"
          value={budgetPromo}
          onChangeText={setBudgetPromo}
        />

        <Text style={styles.label}>Diskon per Porsi (Rp)</Text>
        <TextInput 
          style={styles.input}
          keyboardType="numeric"
          value={diskon}
          onChangeText={setDiskon}
        />

        <TouchableOpacity 
          style={styles.button} 
          onPress={handleOptimize}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Optimalkan</Text>
          )}
        </TouchableOpacity>
      </View>

      {result && result.status === 'Optimal' && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Hasil Optimasi</Text>
          <Text style={styles.resultText}>Total Keuntungan: Rp {result.total_keuntungan_bersih_maksimal}</Text>
          <Text style={styles.resultText}>Total Biaya Promo: Rp {result.total_biaya_promo_terpakai}</Text>
          <Text style={styles.resultText}>Total Porsi Terjual: {result.total_porsi_terjual}</Text>
          
          <Text style={[styles.resultTitle, {marginTop: 20}]}>Rekomendasi Menu:</Text>
          {result.rekomendasi_menu.map((menu, index) => (
            <View key={index} style={styles.menuItem}>
              <Text style={styles.menuName}>{menu.nama_menu}</Text>
              <Text>Porsi: {menu.rekomendasi_porsi_terjual}</Text>
              <Text>Income: Rp {menu.total_net_income}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#3b82f6',
    textAlign: 'center',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#1e293b',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  label: {
    color: '#cbd5e1',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#334155',
    color: '#f8fafc',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#4f46e5',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  resultCard: {
    backgroundColor: '#1e293b',
    padding: 20,
    borderRadius: 12,
    borderTopWidth: 4,
    borderTopColor: '#10b981',
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 10,
  },
  resultText: {
    color: '#10b981',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  menuItem: {
    backgroundColor: '#334155',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  menuName: {
    color: '#f8fafc',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  }
});
