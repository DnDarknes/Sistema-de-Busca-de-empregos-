import { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  Alert, StyleSheet, ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function PainelRecrutador() {
  const [vagas, setVagas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const carregarVagas = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userId = await AsyncStorage.getItem('userId'); 

      const res = await api.get('/jobs', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const vagasFiltradas = res.data.filter(
        (vaga: any) => vaga.createdBy?._id === userId
      );

      setVagas(vagasFiltradas);
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível carregar as vagas.');
    } finally {
      setLoading(false);
    }
  };

  const excluirVaga = async (id: string) => {
    try {
      const token = await AsyncStorage.getItem('token');
      await api.delete(`/jobs/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      carregarVagas();
    } catch (err) {
      Alert.alert('Erro', 'Erro ao excluir vaga.');
    }
  };

  useEffect(() => {
    carregarVagas();
  }, []);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#A64AC9" />
        <Text style={styles.loadingText}>Carregando vagas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Painel do Recrutador</Text>

      <TouchableOpacity onPress={() => router.push('/criarvaga')} style={styles.botaoCriar}>
        <Icon name="plus" size={18} color="#fff" style={{ marginRight: 6 }} />
        <Text style={styles.textoBotao}>Criar Nova Vaga</Text>
      </TouchableOpacity>

      <FlatList
        data={vagas}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.titulo}>{item.title}</Text>
            <Text style={styles.descricao}>{item.description}</Text>
            {item.createdBy && (
              <Text style={styles.criadaPor}>
                Criada por: {item.createdBy.name || item.createdBy.email}
              </Text>
            )}
            <View style={styles.botoes}>
              <TouchableOpacity
                onPress={() => router.push(`/editarVaga/${item._id}`)}
                style={styles.btnEditar}
              >
                <Icon name="pencil-outline" size={18} color="#fff" />
                <Text style={styles.btnTexto}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => excluirVaga(item._id)}
                style={styles.btnExcluir}
              >
                <Icon name="trash-can-outline" size={18} color="#fff" />
                <Text style={styles.btnTexto}>Excluir</Text>
              </TouchableOpacity>
            </View>

            {/* ✅ NOVO BOTÃO PARA VER CANDIDATURAS */}
            <TouchableOpacity
              onPress={() => router.push(`/candidaturas/${item._id}`)}
              style={styles.btnCandidaturas}
            >
              <Icon name="account-multiple" size={18} color="#fff" />
              <Text style={styles.btnTexto}>Ver Candidaturas</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.listaVazia}>Nenhuma vaga cadastrada.</Text>
        }
      />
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
  botaoCriar: {
    backgroundColor: '#A64AC9',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  textoBotao: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#2D1E3C',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  titulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#A64AC9',
    marginBottom: 4,
  },
  descricao: {
    color: '#ddd',
    fontSize: 14,
    marginBottom: 8,
  },
  criadaPor: {
    fontSize: 12,
    color: '#aaa',
    marginBottom: 10,
  },
  botoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  btnEditar: {
    backgroundColor: '#6C63FF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  btnExcluir: {
    backgroundColor: '#C63636',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  btnCandidaturas: {
    backgroundColor: '#28A745',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
});
