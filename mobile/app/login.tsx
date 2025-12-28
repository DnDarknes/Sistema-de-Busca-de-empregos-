import { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  Alert,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    try {
      const response = await api.post('/auth/login', {
        email,
        password: senha,

      });

      const { token, role, user } = response.data;
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('userId', user._id);

      Alert.alert('Login realizado com sucesso!');
      if (role === 'recrutador') {
        router.push('/painelRecrutador');
      } else {
        router.push('/vagas');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Erro ao fazer login';
      Alert.alert('Falha no login', msg);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Ilustração topo */}
      <Image
        source={require('../assets/login-illustration.png')}
        style={styles.image}
      />

      {/* Logo */}
      <Image
        source={require('../assets/logo.png')}
        style={styles.logo}
      />

      <Text style={styles.title}>Entrar na Conta</Text>
      <Text style={styles.subtitle}>Entre na sua conta</Text>

      <TextInput
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
        style={styles.input}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>ENTRAR</Text>
      </TouchableOpacity>

      <Text style={styles.or}>ou</Text>

      <TouchableOpacity onPress={() => router.push('/register')}>
        <Text style={styles.link}>Crie uma Conta</Text>
      </TouchableOpacity>

      {/* Rodapé */}
      <View style={styles.footer}>
        <Image source={require('../assets/logo.png')} style={styles.footerIcon} />
        <Text style={styles.footerText}>Sobre nós</Text>
        <Text style={styles.footerText}>Trabalhe Conosco</Text>
        <Text style={styles.footerText}>Contatos</Text>
        <Text style={styles.footerText}>©2024 conexaodetalentos</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1D0F2B',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  image: {
     width: '100%',
    height: 180,
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  logo: {
    width: 90,
    height: 90,
    marginBottom: 10,
  },
  title: {
    fontSize: 22,
    color: '#fff',
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#fff',
    marginBottom: 20,
  },
  input: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginBottom: 10,
  },
  link: {
    color: '#ccc',
    marginVertical: 8,
    textDecorationLine: 'underline',
  },
  button: {
    backgroundColor: '#A64AC9',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 50,
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  or: {
    color: '#fff',
    marginVertical: 10,
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  footerIcon: {
    width: 50,
    height: 50,
    marginBottom: 5,
  },
  footerText: {
    color: '#ccc',
    fontSize: 12,
    marginTop: 2,
  },
});