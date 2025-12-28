import { useState, useEffect, useRef } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Button,
  StyleSheet,
  Alert,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import api from '../../services/api';

export default function EditarVaga() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [endereco, setEndereco] = useState('');
  const [latitude, setLatitude] = useState(-23.55052);
  const [longitude, setLongitude] = useState(-46.633308);
  const [empresa, setEmpresa] = useState('');
  const [sugestoesCidade, setSugestoesCidade] = useState<any[]>([]);
  const [sugestoesEstado, setSugestoesEstado] = useState<any[]>([]);
  const [sugestoesEndereco, setSugestoesEndereco] = useState<any[]>([]);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    (async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const res = await api.get(`/jobs/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const vaga = res.data;
        setTitulo(vaga.title);
        setDescricao(vaga.description);
        setCidade(vaga.location.city);
        setEstado(vaga.location.state);
        setEndereco(vaga.location.street || '');
        setLatitude(vaga.location.coordinates[1]);
        setLongitude(vaga.location.coordinates[0]);
        setEmpresa(vaga.company);
      } catch (err) {
        Alert.alert('Erro', 'Não foi possível carregar os dados da vaga.');
      }
    })();
  }, [id]);

  const buscarSugestoesCidade = async (texto: string) => {
    if (texto.length < 1) {
      setSugestoesCidade([]);
      return;
    }
    try {
      const response = await axios.get(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(texto)}&limit=10`
      );
      const cidades = response.data.features.filter((f: any) => {
        const osm_key = f.properties.osm_key;
        const osm_value = f.properties.osm_value;
        return (
          osm_key === 'place' &&
          ['city', 'town', 'village', 'municipality'].includes(osm_value)
        );
      });
      setSugestoesCidade(cidades);
    } catch (err) {
      console.log('Erro ao buscar sugestões de cidade:', err);
    }
  };

  const buscarSugestoesEstado = async (texto: string) => {
    if (texto.length < 1) {
      setSugestoesEstado([]);
      return;
    }
    try {
      const response = await axios.get(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(texto)}&limit=10`
      );
      const estados = response.data.features.filter((f: any) => {
        const osm_key = f.properties.osm_key;
        const osm_value = f.properties.osm_value;
        return osm_key === 'place' && ['state', 'region'].includes(osm_value);
      });
      setSugestoesEstado(estados);
    } catch (err) {
      console.log('Erro ao buscar sugestões de estado:', err);
    }
  };

  const buscarSugestoesEndereco = async (texto: string) => {
    if (texto.length < 1) {
      setSugestoesEndereco([]);
      return;
    }
    try {
      let query = texto;
      if (cidade) query += `, ${cidade}`;
      if (estado) query += `, ${estado}`;

      const response = await axios.get(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=10`
      );
      const enderecos = response.data.features.filter((f: any) => {
        const osm_key = f.properties.osm_key;
        return osm_key === 'highway' || osm_key === 'street';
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

  const salvarAlteracoes = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      await api.patch(`/jobs/${id}`, {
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
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      Alert.alert('Sucesso', 'Vaga atualizada!');
      router.push('/painelRecrutador');
    } catch (err: any) {
      console.log(err.response?.data || err.message);
      Alert.alert('Erro', 'Erro ao atualizar a vaga.');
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
      <Text style={styles.title}>Editar Vaga</Text>

      <TextInput style={styles.input} value={titulo} onChangeText={setTitulo} placeholder="Título" />
      <TextInput style={[styles.input, { height: 80 }]} multiline value={descricao} onChangeText={setDescricao} placeholder="Descrição" />
      <TextInput style={styles.input} value={empresa} onChangeText={setEmpresa} placeholder="Empresa" />

      <TextInput style={styles.input} value={cidade} onChangeText={setCidade} placeholder="Cidade" />
      {sugestoesCidade.map((item, i) => (
        <TouchableOpacity key={i} onPress={() => selecionarCidade(item)} style={styles.sugestao}>
          <Text>{item.properties.name}</Text>
        </TouchableOpacity>
      ))}

      <TextInput style={styles.input} value={estado} onChangeText={setEstado} placeholder="Estado" />
      {sugestoesEstado.map((item, i) => (
        <TouchableOpacity key={i} onPress={() => selecionarEstado(item)} style={styles.sugestao}>
          <Text>{item.properties.name}</Text>
        </TouchableOpacity>
      ))}

      <TextInput style={styles.input} value={endereco} onChangeText={setEndereco} placeholder="Endereço" />
      {sugestoesEndereco.map((item, i) => (
        <TouchableOpacity key={i} onPress={() => selecionarEndereco(item)} style={styles.sugestao}>
          <Text>{item.properties.name}</Text>
        </TouchableOpacity>
      ))}

      <MapView
        ref={mapRef}
        style={styles.map}
        region={{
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

      <Button title="Salvar Alterações" onPress={salvarAlteracoes} color="#6C63FF" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  sugestao: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fafafa',
  },
  map: {
    width: '100%',
    height: 200,
    marginVertical: 20,
    borderRadius: 10,
  },
});
