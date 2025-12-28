import { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, ActivityIndicator, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

export default function Perfil() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [candidaturas, setCandidaturas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');

  const carregarPerfil = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await api.get('/auth/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      setName(res.data.name);
    } catch (err) {
      Alert.alert('Erro', 'Erro ao carregar dados do usuário');
    }
  };

  const carregarCandidaturas = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await api.get('/users/me/applications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCandidaturas(res.data);
    } catch (err) {
      Alert.alert('Erro', 'Erro ao carregar candidaturas');
    }
  };

  const salvarEdicao = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    await api.put('/auth/profile', { name }, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setUser({ ...user, name });
    setEditing(false);
    Alert.alert('Sucesso', 'Dados atualizados com sucesso');
  } catch (err) {
    console.error('Erro ao atualizar perfil:', err.response?.data || err.message);
    Alert.alert('Erro', 'Erro ao atualizar perfil');
  }
};


  useEffect(() => {
    const fetchData = async () => {
      await carregarPerfil();
      setLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (user?._id) {
      carregarCandidaturas();
    }
  }, [user]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#A64AC9" />
        <Text style={styles.loadingText}>Carregando dados...</Text>
      </View>
    );
  }

  // FlatList com ListHeaderComponent para os dados do perfil
  return (
    <View style={styles.container}>
      <FlatList
        data={candidaturas}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Meu Perfil</Text>

            <View style={styles.section}>
              <Text style={styles.label}>Nome:</Text>
              {editing ? (
                <TextInput
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                />
              ) : (
                <Text style={styles.value}>{user.name}</Text>
              )}
              <Text style={styles.label}>Email:</Text>
              <Text style={styles.value}>{user.email}</Text>
              <TouchableOpacity
                style={styles.btnEditar}
                onPress={editing ? salvarEdicao : () => setEditing(true)}
              >
                <Text style={styles.btnEditarTexto}>
                  {editing ? 'Salvar' : 'Editar Perfil'}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.subtitle}>Minhas Candidaturas</Text>
            {candidaturas.length === 0 && (
              <Text style={styles.vazio}>
                Você ainda não se candidatou a nenhuma vaga.
              </Text>
            )}
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cargo}>{item.jobId?.title}</Text>
            <Text style={styles.status}>Status: {item.status}</Text>
          </View>
        )}
        ListFooterComponent={
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.voltarBtn}
          >
            <Text style={styles.voltarTexto}>Voltar</Text>
          </TouchableOpacity>
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1D0F2B',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  loading: {
    flex: 1,
    backgroundColor: '#1D0F2B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#ccc',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  section: {
    backgroundColor: '#2D1E3C',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  label: {
    color: '#aaa',
    fontSize: 14,
    marginTop: 10,
  },
  value: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 8,
    marginTop: 4,
  },
  btnEditar: {
    backgroundColor: '#A64AC9',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    alignItems: 'center',
  },
  btnEditarTexto: {
    color: '#fff',
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 20,
    color: '#fff',
    marginBottom: 10,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#2D1E3C',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  cargo: {
    color: '#A64AC9',
    fontWeight: 'bold',
    fontSize: 16,
  },
  status: {
    color: '#fff',
    marginTop: 4,
  },
  vazio: {
    color: '#ccc',
    fontStyle: 'italic',
    marginBottom: 20,
  },
  voltarBtn: {
    marginTop: 20,
    backgroundColor: '#A64AC9',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  voltarTexto: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
