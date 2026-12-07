import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";

type Props = {
  aoConcluirCadastro: (dados: { nome: string; email: string; senha: string; interesses: string[] }) => Promise<{ precisaConfirmarEmail: boolean }>;
  aoVoltarParaLogin: () => void;
};

const opcoes = ["Festas & Shows", "Gastronomia", "Eventos infantis", "Cultura & Teatro"];

export default function TelaCadastro({ aoConcluirCadastro, aoVoltarParaLogin }: Props) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [interesses, setInteresses] = useState<string[]>([]);
  const [carregando, setCarregando] = useState(false);

  function alternarInteresse(item: string) {
    setInteresses((atuais) => atuais.includes(item) ? atuais.filter((interesse) => interesse !== item) : [...atuais, item]);
  }

  function concluir() {
    if (!nome.trim() || !email.trim() || !senha) {
      Alert.alert("Complete seus dados", "Preencha nome, e-mail e senha para criar sua conta.");
      return;
    }
    if (senha.length < 8) {
      Alert.alert("Escolha outra senha", "Use pelo menos 8 caracteres.");
      return;
    }
    setCarregando(true);
    aoConcluirCadastro({ nome: nome.trim(), email: email.trim(), senha, interesses })
      .then((resultado) => {
        if (resultado.precisaConfirmarEmail) {
          Alert.alert("Confirme seu e-mail", "Enviamos um link de confirmação. Após confirmar, volte e entre na sua conta.");
          aoVoltarParaLogin();
        }
      })
      .catch((erro: Error) => Alert.alert("Não foi possível criar a conta", erro.message))
      .finally(() => setCarregando(false));
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View pointerEvents="none" style={[styles.background, { backgroundImage: "linear-gradient(145deg, #edf2ff 0%, #f7effb 42%, #f7f8fa 78%)" } as never]} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.top}>
            <TouchableOpacity onPress={aoVoltarParaLogin} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Voltar ao login">
              <Feather name="arrow-left" size={22} color="#082c54" />
            </TouchableOpacity>
            <View style={styles.heading}>
              <Text style={styles.brand}>CRUZEIRO DO SUL 4.0</Text>
              <Text style={styles.title}>Criar conta</Text>
              <Text style={styles.subtitle}>Descubra eventos e aproveite a cidade.</Text>
            </View>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Nome completo</Text>
            <TextInput style={styles.input} placeholder="Como podemos chamar você?" placeholderTextColor="#777d87" value={nome} onChangeText={setNome} autoCapitalize="words" textContentType="name" />

            <Text style={styles.label}>E-mail</Text>
            <TextInput style={styles.input} placeholder="seu.email@exemplo.com" placeholderTextColor="#777d87" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" />

            <Text style={styles.label}>Senha</Text>
            <TextInput style={styles.input} placeholder="Crie uma senha com 8 caracteres" placeholderTextColor="#777d87" value={senha} onChangeText={setSenha} secureTextEntry textContentType="newPassword" />

            <Text style={styles.interestTitle}>O que você gosta de fazer?</Text>
            <View style={styles.chips}>
              {opcoes.map((item) => {
                const ativo = interesses.includes(item);
                return (
                  <TouchableOpacity key={item} onPress={() => alternarInteresse(item)} style={[styles.chip, ativo && styles.chipActive]} accessibilityRole="checkbox" accessibilityState={{ checked: ativo }}>
                    <Text style={[styles.chipText, ativo && styles.chipTextActive]}>{item}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={concluir} disabled={carregando} accessibilityRole="button">
              <Text style={styles.buttonText}>{carregando ? "Criando conta..." : "Criar conta"}</Text>
              <Feather name="arrow-right" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Já tem uma conta?</Text>
            <TouchableOpacity onPress={aoVoltarParaLogin} accessibilityRole="button" hitSlop={8}>
              <Text style={styles.link}>Fazer login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f7f8fa" },
  flex: { flex: 1 },
  background: StyleSheet.absoluteFill,
  scroll: { flexGrow: 1, paddingHorizontal: 25, paddingTop: 18, paddingBottom: 28 },
  top: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 24 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#ffffffb8", alignItems: "center", justifyContent: "center", marginTop: 2 },
  heading: { flex: 1 },
  brand: { color: "#061f40", fontSize: 21, lineHeight: 28, fontWeight: "900", letterSpacing: -0.5 },
  title: { color: "#082c54", fontSize: 29, fontWeight: "800", marginTop: 17 },
  subtitle: { color: "#565b64", fontSize: 15, marginTop: 5 },
  form: { backgroundColor: "#ffffffd9", borderRadius: 24, padding: 20, borderWidth: 1, borderColor: "#ffffff" },
  label: { color: "#202124", fontSize: 14, fontWeight: "700", marginBottom: 7, marginTop: 15 },
  input: { minHeight: 54, borderRadius: 14, borderWidth: 1.2, borderColor: "#c6cbd5", backgroundColor: "#fff", paddingHorizontal: 15, color: "#25272b", fontSize: 16 },
  interestTitle: { color: "#082c54", fontSize: 16, fontWeight: "700", marginTop: 24, marginBottom: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderRadius: 20, borderWidth: 1, borderColor: "#c6cbd5", backgroundColor: "#fff", paddingHorizontal: 13, paddingVertical: 9 },
  chipActive: { backgroundColor: "#f2e8fc", borderColor: "#8737d7" },
  chipText: { color: "#343943", fontSize: 13, fontWeight: "600" },
  chipTextActive: { color: "#7830c3" },
  primaryButton: { minHeight: 60, borderRadius: 34, backgroundColor: "#063a70", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 10, marginTop: 26, shadowColor: "#7735a8", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.17, shadowRadius: 12, elevation: 5 },
  buttonText: { color: "#fff", fontWeight: "800", fontSize: 17 },
  footer: { alignItems: "center", gap: 7, marginTop: "auto", paddingTop: 28 },
  footerText: { color: "#565b64", fontSize: 16 },
  link: { color: "#8737d7", fontWeight: "700", fontSize: 15 },
});
