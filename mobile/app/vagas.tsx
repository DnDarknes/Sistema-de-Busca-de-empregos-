import { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  ActivityIndicator, StyleSheet
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import api from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const accessibilityTypes = ['visual', 'auditiva', 'fisica', 'intelectual', 'multipla', 'outra'];

const estadosBrasil = [
  '', 'Acre', 'Alagoas', 'Amapá', 'Amazonas', 'Bahia',
  'Ceará', 'Distrito Federal', 'Espírito Santo', 'Goiás',
  'Maranhão', 'Mato Grosso', 'Mato Grosso do Sul', 'Minas Gerais',
  'Pará', 'Paraíba', 'Paraná', 'Pernambuco', 'Piauí',
  'Rio de Janeiro', 'Rio Grande do Norte', 'Rio Grande do Sul',
  'Rondônia', 'Roraima', 'Santa Catarina', 'São Paulo',
  'Sergipe', 'Tocantins'
];

export default function Vagas() {
  const [vagas, setVagas] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterAcc, setFilterAcc] = useState<string[]>([]);
  const [filterState, setFilterState] = useState('');
  const router = useRouter();

  const fetchVagas = async (accessFilter: string[] = [], stateFilter = '') => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const params: any = {};
      if (accessFilter.length) params.accessibilitySupport = accessFilter.join(',');
      if (stateFilter) params.state = stateFilter;

      const endpoint =
        accessFilter.length || stateFilter
          ? '/jobs/filter/accessibility'
          : '/jobs';

      const res = await api.get(endpoint, { headers, params });
      setVagas(res.data);
    } catch (err: any) {
      if (err.response?.status === 404) {
        setVagas([]);
      } else {
        console.error('Erro ao buscar vagas:', err.response?.data || err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVagas();
  }, []);

  const toggleAccess = (tipo: string) => {
    const updated = filterAcc.includes(tipo)
      ? filterAcc.filter(t => t !== tipo)
      : [...filterAcc, tipo];
    setFilterAcc(updated);
    fetchVagas(updated, filterState);
  };

  const handleStateChange = (estado: string) => {
    setFilterState(estado);
    fetchVagas(filterAcc, estado);
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#A64AC9" />
          <Text style={{ color: '#888', marginTop: 10 }}>Carregando vagas...</Text>
        </View>
      ) : (
        <>
          <TouchableOpacity style={styles.perfilButton} onPress={() => router.push('/perfil')}>
            <Text style={styles.perfilButtonText}>Ir para Perfil</Text>
          </TouchableOpacity>

          <FlatList
            data={vagas}
            keyExtractor={(item) => item._id}
            ListHeaderComponent={
              <View style={styles.header}>
                <Text style={styles.title}>Vagas Disponíveis</Text>
                <Text style={styles.filterTitle}>Filtrar por Acessibilidade</Text>
                <View style={styles.filterRow}>
                  {accessibilityTypes.map(tipo => (
                    <TouchableOpacity
                      key={tipo}
                      style={[
                        styles.filterBtn,
                        filterAcc.includes(tipo) && styles.filterBtnSelected
                      ]}
                      onPress={() => toggleAccess(tipo)}
                    >
                      <Text style={[
                        styles.filterBtnText,
                        filterAcc.includes(tipo) && styles.filterBtnTextSelected
                      ]}>
                        {tipo}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.filterTitle}>Filtrar por Estado</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={filterState}
                    onValueChange={handleStateChange}
                    style={styles.picker}
                    dropdownIconColor="#fff"
                  >
                    {estadosBrasil.map((estado, index) => (
                      <Picker.Item key={index} label={estado || 'Todos'} value={estado} />
                    ))}
                  </Picker>
                </View>
              </View>
            }
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() =>
                  router.push({ pathname: '/detalhes', params: { id: item._id } })
                }
              >
                <Text style={styles.titulo}>{item.title}</Text>
                <Text style={styles.descricao}>{item.description}</Text>
                <Text style={styles.local}>
                  {item.location.city}, {item.location.state}
                </Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={{ textAlign: 'center', color: '#aaa' }}>
                Nenhuma vaga disponível
              </Text>
            }
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1D0F2B',
  },
  perfilButton: {
    backgroundColor: '#A64AC9',
    padding: 12,
    margin: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  perfilButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  header: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 6,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
  },
  filterBtn: {
    backgroundColor: '#333',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    margin: 5,
  },
  filterBtnSelected: {
    backgroundColor: '#A64AC9',
  },
  filterBtnText: {
    color: '#ccc',
    fontSize: 13,
  },
  filterBtnTextSelected: {
    color: '#fff',
  },
  pickerContainer: {
    backgroundColor: '#2D1E3C',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  picker: {
    color: '#fff',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#2D1E3C',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  titulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#A64AC9',
    marginBottom: 6,
  },
  descricao: {
    color: '#ddd',
    marginBottom: 6,
  },
  local: {
    color: '#aaa',
    fontStyle: 'italic',
  },
});
