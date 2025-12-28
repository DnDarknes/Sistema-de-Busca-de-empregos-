import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ActivityIndicator, FlatList,
  TouchableOpacity, Alert, Linking
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function CandidaturasPorVaga() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [candidaturas, setCandidaturas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const carregarCandidaturas = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await api.get(`/jobs/${id}/applications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCandidaturas(res.data);
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar as candidaturas.');
    } finally {
      setLoading(false);
    }
  };

  const atualizarStatus = async (appId: string, status: 'Aprovado' | 'Rejeitado') => {
    try {
      const token = await AsyncStorage.getItem('token');
      const endpoint = status === 'Aprovado' ? 'approve' : 'reject';

      await api.post(`/applications/${appId}/${endpoint}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCandidaturas(candidaturas.map(app =>
        app._id === appId ? { ...app, status } : app
      ));

      Alert.alert(`Candidatura ${status.toLowerCase()} com sucesso!`);
    } catch (err: any) {
      console.error('Erro ao atualizar status:', err.response?.data || err.message || err);
      Alert.alert('Erro', `Não foi possível ${status.toLowerCase()} a candidatura.`);
    }
  };

  const abrirCurriculoSeguro = async (applicationId: string) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Erro', 'Usuário não autenticado');
        return;
      }
      const res = await api.get(`/applications/${applicationId}/resume-link`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const urlSeguro = res.data.link;
      await Linking.openURL(urlSeguro);
    } catch (error) {
      console.error('Erro ao abrir currículo:', error);
      Alert.alert('Erro', 'Não foi possível abrir o currículo.');
    }
  };

  useEffect(() => {
    carregarCandidaturas();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#A64AC9" />
        <Text style={styles.loadingText}>Carregando candidaturas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Candidaturas</Text>

      <FlatList
        data={candidaturas}
        keyExtractor={item => item._id}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.nome}>
              Candidato: {item.userId?.name || item.userId?.email}
            </Text>
            <Text style={styles.status}>
              Status: <Text style={{ fontWeight: 'bold' }}>{item.status}</Text>
            </Text>

            <TouchableOpacity
              onPress={() => abrirCurriculoSeguro(item._id)}
              style={styles.linkBtn}
            >
              <Icon name="file-document-outline" size={18} color="#fff" />
              <Text style={styles.linkText}>Ver Currículo</Text>
            </TouchableOpacity>

            <View style={styles.botoes}>
              <TouchableOpacity
                onPress={() => atualizarStatus(item._id, 'Aprovado')}
                style={styles.btnAprovar}
              >
                <Icon name="check" size={18} color="#fff" />
                <Text style={styles.btnTexto}>Aprovar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => atualizarStatus(item._id, 'Rejeitado')}
                style={styles.btnRejeitar}
              >
                <Icon name="close" size={18} color="#fff" />
                <Text style={styles.btnTexto}>Rejeitar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.listaVazia}>Nenhuma candidatura encontrada.</Text>}
      />

      <TouchableOpacity onPress={() => router.back()} style={styles.botaoVoltar}>
        <Icon name="arrow-left" size={18} color="#fff" style={{ marginRight: 6 }} />
        <Text style={styles.voltarTexto}>Voltar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1D0F2B',
    padding: 20,
  },
  title: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#2D1E3C',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  nome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#A64AC9',
    marginBottom: 4,
  },
  status: {
    fontSize: 14,
    color: '#ddd',
    marginBottom: 10,
  },
  linkBtn: {
    backgroundColor: '#6C63FF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 10,
    gap: 6,
  },
  linkText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  botoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  btnAprovar: {
    backgroundColor: '#28A745',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  btnRejeitar: {
    backgroundColor: '#C63636',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  btnTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 4,
  },
  listaVazia: {
    color: '#aaa',
    textAlign: 'center',
    marginTop: 40,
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
  botaoVoltar: {
    marginTop: 10,
    alignSelf: 'center',
    backgroundColor: '#A64AC9',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
  },
  voltarTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
