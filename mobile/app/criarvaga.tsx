import { useState, useEffect, useRef } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import axios from 'axios';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

export default function CriarVaga() {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [endereco, setEndereco] = useState('');
  const [latitude, setLatitude] = useState(-23.55052);
  const [longitude, setLongitude] = useState(-46.633308);
  const [acessibilidade, setAcessibilidade] = useState<string[]>([]);
  const [sugestoesCidade, setSugestoesCidade] = useState<any[]>([]);
  const [sugestoesEstado, setSugestoesEstado] = useState<any[]>([]);
  const [sugestoesEndereco, setSugestoesEndereco] = useState<any[]>([]);
  const mapRef = useRef<MapView>(null);
  const router = useRouter();

  const toggleAcessibilidade = (tipo: string) => {
    setAcessibilidade((prev) =>
      prev.includes(tipo) ? prev.filter((t) => t !== tipo) : [...prev, tipo]
    );
  };

  const buscarSugestoesCidade = async (texto: string) => {
    if (texto.length < 1) return setSugestoesCidade([]);
    try {
      const response = await axios.get(`https://photon.komoot.io/api/?q=${encodeURIComponent(texto)}&limit=10`);
      const cidades = response.data.features.filter((f: any) => {
        const { osm_key, osm_value } = f.properties;
        return osm_key === 'place' && ['city', 'town', 'village', 'municipality'].includes(osm_value);
      });
      setSugestoesCidade(cidades);
    } catch (err) {
      console.log('Erro ao buscar sugestões de cidade:', err);
    }
  };

  const buscarSugestoesEstado = async (texto: string) => {
    if (texto.length < 1) return setSugestoesEstado([]);
    try {
      const response = await axios.get(`https://photon.komoot.io/api/?q=${encodeURIComponent(texto)}&limit=10`);
      const estados = response.data.features.filter((f: any) => {
        const { osm_key, osm_value } = f.properties;
        return osm_key === 'place' && ['state', 'region'].includes(osm_value);
      });
      setSugestoesEstado(estados);
    } catch (err) {
      console.log('Erro ao buscar sugestões de estado:', err);
    }
  };

  const buscarSugestoesEndereco = async (texto: string) => {
    if (texto.length < 1) return setSugestoesEndereco([]);
    try {
      let query = texto;
      if (cidade) query += `, ${cidade}`;
      if (estado) query += `, ${estado}`;

      const response = await axios.get(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=10`);
      const enderecos = response.data.features.filter((f: any) => {
        return ['highway', 'street'].includes(f.properties.osm_key);
      });
      setSugestoesEndereco(enderecos);
    } catch (err) {
      console.log('Erro ao buscar sugestões de endereço:', err);
    }
  };

  const selecionarCidade = (item: any) => {
    setCidade(item.properties.name);
    setEstado(item.properties.state || estado);
    const [lon, lat] = item.geometry.coordinates;
    setLatitude(lat);
    setLongitude(lon);
    setSugestoesCidade([]);
    mapRef.current?.animateToRegion({
      latitude: lat,
      longitude: lon,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    });
  };

  const selecionarEstado = (item: any) => {
    setEstado(item.properties.name);
    const [lon, lat] = item.geometry.coordinates;
    setLatitude(lat);
    setLongitude(lon);
    setSugestoesEstado([]);
    mapRef.current?.animateToRegion({
      latitude: lat,
      longitude: lon,
      latitudeDelta: 1,
      longitudeDelta: 1,
    });
  };

  const selecionarEndereco = (item: any) => {
    setEndereco(item.properties.name);
    const [lon, lat] = item.geometry.coordinates;
    setLatitude(lat);
    setLongitude(lon);
    setSugestoesEndereco([]);
    mapRef.current?.animateToRegion({
      latitude: lat,
      longitude: lon,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const handleCriarVaga = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      await api.post(
        '/jobs',
        {
          title: titulo,
          description: descricao,
          company: empresa,
          location: {
            type: 'Point',
            coordinates: [longitude, latitude],
            city: cidade,
            state: estado,
            street: endereco,
          },
          accessibilitySupport: acessibilidade,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      Alert.alert('Sucesso', 'Vaga criada!');
      router.push('/painelRecrutador');
    } catch (err) {
      Alert.alert('Erro', 'Erro ao criar vaga');
      console.log(err);
    }
  };

  useEffect(() => {
    buscarSugestoesCidade(cidade);
  }, [cidade]);

  useEffect(() => {
    buscarSugestoesEstado(estado);
  }, [estado]);

  useEffect(() => {
    buscarSugestoesEndereco(endereco);
  }, [endereco]);

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Criar Nova Vaga</Text>

      <TextInput placeholder="Título" style={styles.input} placeholderTextColor="#aaa" value={titulo} onChangeText={setTitulo} />
      <TextInput placeholder="Descrição" style={[styles.input, { height: 80 }]} multiline placeholderTextColor="#aaa" value={descricao} onChangeText={setDescricao} />
      <TextInput placeholder="Empresa" style={styles.input} placeholderTextColor="#aaa" value={empresa} onChangeText={setEmpresa} />

      <TextInput placeholder="Cidade" style={styles.input} placeholderTextColor="#aaa" value={cidade} onChangeText={setCidade} />
      {sugestoesCidade.map((item, i) => (
        <TouchableOpacity key={i} onPress={() => selecionarCidade(item)} style={styles.sugestao}>
          <Text style={{ color: '#fff' }}>{item.properties.name}</Text>
        </TouchableOpacity>
      ))}

      <TextInput placeholder="Estado" style={styles.input} placeholderTextColor="#aaa" value={estado} onChangeText={setEstado} />
      {sugestoesEstado.map((item, i) => (
        <TouchableOpacity key={i} onPress={() => selecionarEstado(item)} style={styles.sugestao}>
          <Text style={{ color: '#fff' }}>{item.properties.name}</Text>
        </TouchableOpacity>
      ))}

      <TextInput placeholder="Endereço" style={styles.input} placeholderTextColor="#aaa" value={endereco} onChangeText={setEndereco} />
      {sugestoesEndereco.map((item, i) => (
        <TouchableOpacity key={i} onPress={() => selecionarEndereco(item)} style={styles.sugestao}>
          <Text style={{ color: '#fff' }}>{item.properties.name}</Text>
        </TouchableOpacity>
      ))}

      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude,
          longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        onPress={(e) => {
          const coord = e.nativeEvent.coordinate;
          setLatitude(coord.latitude);
          setLongitude(coord.longitude);
        }}
      >
        <Marker coordinate={{ latitude, longitude }} />
      </MapView>

      <Text style={styles.label}>Acessibilidade:</Text>
      <View style={styles.accessibilityButtons}>
        {['visual', 'auditiva', 'fisica', 'intelectual', 'multipla', 'outra'].map((tipo) => (
          <TouchableOpacity
            key={tipo}
            style={[
              styles.accButton,
              acessibilidade.includes(tipo) && styles.accButtonSelected,
            ]}
            onPress={() => toggleAcessibilidade(tipo)}
          >
            <Text
              style={[
                styles.accButtonText,
                acessibilidade.includes(tipo) && styles.accButtonTextSelected,
              ]}
            >
              {acessibilidade.includes(tipo) ? '✓ ' : ''}{tipo}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.createButton} onPress={handleCriarVaga}>
        <Text style={styles.createButtonText}>Criar Vaga</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#1D0F2B',
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#2D1E3C',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 16,
    marginBottom: 12,
  },
  sugestao: {
    backgroundColor: '#3A2B4B',
    padding: 10,
    borderRadius: 12,
    marginBottom: 6,
  },
  label: {
    fontWeight: 'bold',
    color: '#fff',
    marginVertical: 12,
    fontSize: 16,
  },
  map: {
    width: '100%',
    height: 200,
    marginVertical: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  accessibilityButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 20,
  },
  accButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#3A2B4B',
    margin: 4,
  },
  accButtonSelected: {
    backgroundColor: '#A64AC9',
  },
  accButtonText: {
    color: '#ccc',
    fontSize: 14,
  },
  accButtonTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  createButton: {
    backgroundColor: '#A64AC9',
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  createButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
