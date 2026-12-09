import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { atualizarMeuPerfil, obterMeuPerfil } from "../utils/data";

const interessesDisponiveis = ["Festas & Shows", "Gastronomia", "Eventos infantis", "Cultura & Teatro"];

type Props = { nomeInicial: string; aoVoltar: () => void };

export default function PerfilTela({ nomeInicial, aoVoltar }: Props) {
  const [nome, setNome] = useState(nomeInicial);
  const [interesses, setInteresses] = useState<string[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);

  useEffect(() => {
    let ativo = true;
    obterMeuPerfil()
      .then((perfil) => {
        if (!ativo) return;
        setNome(perfil.nome || nomeInicial);
        setInteresses(perfil.interesses);
      })
      .catch((error: Error) => { if (ativo) setMensagem(`Não foi possível carregar o perfil: ${error.message}`); })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, [nomeInicial]);

  function alternarInteresse(interesse: string) {
    setInteresses((atuais) => atuais.includes(interesse)
      ? atuais.filter((item) => item !== interesse)
      : [...atuais, interesse]);
  }

  async function salvar() {
    if (!nome.trim()) {
      setMensagem("Informe seu nome para salvar o perfil.");
      setSucesso(false);
      return;
    }
    setSalvando(true);
    setMensagem("");
    try {
      await atualizarMeuPerfil({ nome: nome.trim(), interesses });
      setMensagem("Perfil salvo.");
      setSucesso(true);
    } catch (error) {
      setMensagem(error instanceof Error ? error.message : "Não foi possível salvar o perfil.");
      setSucesso(false);
    } finally {
      setSalvando(false);
    }
  }

  return <SafeAreaView style={styles.tela}>
    <View style={styles.topo}>
      <TouchableOpacity onPress={aoVoltar} style={styles.voltar} accessibilityRole="button" accessibilityLabel="Voltar">
        <Feather name="arrow-left" size={22} color="#063a70" />
      </TouchableOpacity>
      <Text style={styles.titulo}>Meu perfil</Text>
    </View>
    <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
      <Image source={require("../../assets/images/leonan.jpeg")} style={styles.avatar} />
      {carregando ? <ActivityIndicator color="#063a70" /> : <>
        <Text style={styles.rotulo}>Nome</Text>
        <TextInput value={nome} onChangeText={setNome} style={styles.input} placeholder="Seu nome" />
        <Text style={styles.subtitulo}>Meus interesses</Text>
        <View style={styles.chips}>
          {interessesDisponiveis.map((item) => {
            const ativo = interesses.includes(item);
            return <TouchableOpacity key={item} onPress={() => alternarInteresse(item)} style={[styles.chip, ativo && styles.chipAtivo]} accessibilityRole="checkbox" accessibilityState={{ checked: ativo }}>
              <Text style={[styles.textoChip, ativo && styles.textoChipAtivo]}>{item}</Text>
            </TouchableOpacity>;
          })}
        </View>
        {!!mensagem && <Text accessibilityRole="alert" style={[styles.mensagem, sucesso && styles.sucesso]}>{mensagem}</Text>}
        <TouchableOpacity onPress={salvar} disabled={salvando} style={styles.botaoSalvar} accessibilityRole="button">
          <Text style={styles.textoSalvar}>{salvando ? "Salvando…" : "Salvar perfil"}</Text>
        </TouchableOpacity>
      </>}
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: "#F3EFF3" },
  topo: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingTop: 12, gap: 12 },
  voltar: { padding: 8 },
  titulo: { fontSize: 22, fontWeight: "bold", color: "#091038" },
  conteudo: { alignItems: "stretch", padding: 22, paddingBottom: 36 },
  avatar: { alignSelf: "center", width: 104, height: 104, borderRadius: 52, marginBottom: 22 },
  rotulo: { color: "#202124", fontSize: 14, fontWeight: "700", marginBottom: 7 },
  input: { minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: "#c6cbd5", backgroundColor: "#fff", paddingHorizontal: 14, color: "#25272b", fontSize: 16 },
  subtitulo: { color: "#082c54", fontSize: 16, fontWeight: "700", marginTop: 24, marginBottom: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderRadius: 20, borderWidth: 1, borderColor: "#c6cbd5", backgroundColor: "#fff", paddingHorizontal: 13, paddingVertical: 9 },
  chipAtivo: { backgroundColor: "#f2e8fc", borderColor: "#8737d7" },
  textoChip: { color: "#343943", fontSize: 13, fontWeight: "600" },
  textoChipAtivo: { color: "#7830c3" },
  mensagem: { color: "#a12828", fontSize: 14, lineHeight: 20, marginTop: 18 },
  sucesso: { color: "#176b43" },
  botaoSalvar: { minHeight: 56, borderRadius: 30, backgroundColor: "#063a70", alignItems: "center", justifyContent: "center", marginTop: 24 },
  textoSalvar: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
