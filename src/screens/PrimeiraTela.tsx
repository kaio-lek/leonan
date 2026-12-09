import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Image, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatarDataEvento, listarEventos, type Evento } from "../utils/data";

type TelaPrincipalProps = {
  aoSair: () => void;
  nomeUsuario: string;
};

const categorias = ["Todos", "Festa", "Shows", "Esportes", "Cultura", "Gastronomia", "Religioso"];

export default function TelaPrincipal({ aoSair, nomeUsuario }: TelaPrincipalProps) {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [filtroAtivo, setFiltroAtivo] = useState("Todos");
  const [textoPesquisa, setTextoPesquisa] = useState("");
  const [eventoAberto, setEventoAberto] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;
    listarEventos()
      .then((resultado) => { if (ativo) setEventos(resultado); })
      .catch((erro: Error) => { if (ativo) setMensagem(`Não foi possível carregar os eventos: ${erro.message}`); })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, []);

  const eventosFiltrados = useMemo(() => {
    const termo = textoPesquisa.trim().toLocaleLowerCase();
    return eventos.filter((evento) => {
      const correspondeTexto = !termo || [evento.nome, evento.local, evento.categoria]
        .some((valor) => valor.toLocaleLowerCase().includes(termo));
      const correspondeCategoria = filtroAtivo === "Todos" || evento.categoria.toLocaleLowerCase() === filtroAtivo.toLocaleLowerCase();
      return correspondeTexto && correspondeCategoria;
    });
  }, [eventos, filtroAtivo, textoPesquisa]);

  function alternarEvento(id: string) {
    setEventoAberto((atual) => atual === id ? null : id);
  }

  return (
    <SafeAreaView style={styles.tela}>
      <ScrollView style={styles.conteudo} contentContainerStyle={styles.conteudoInterno} showsVerticalScrollIndicator={false}>
        <View style={styles.cabecalho}>
          <View style={styles.perfilTopo}>
            <Image source={require("../../assets/images/leonan.jpeg")} style={styles.avatar} />
            <View style={styles.identificacao}>
              <Text style={styles.saudacao}>Olá, {nomeUsuario}!</Text>
              <Text style={styles.cidade}>Cruzeiro do Sul 4.0</Text>
            </View>
          </View>
          <TouchableOpacity onPress={aoSair} accessibilityRole="button" accessibilityLabel="Sair da conta" style={styles.botaoSair}>
            <Ionicons name="exit-outline" size={24} color="#063a70" />
          </TouchableOpacity>
        </View>

        <View style={styles.caixaPesquisa}>
          <Ionicons name="search" size={18} color="#7A7A7A" style={styles.iconePesquisa} />
          <TextInput placeholder="Pesquisar eventos ou locais" placeholderTextColor="#7A7A7A" style={styles.inputPesquisa} value={textoPesquisa} onChangeText={setTextoPesquisa} accessibilityLabel="Pesquisar eventos ou locais" />
          {textoPesquisa.length > 0 && <TouchableOpacity onPress={() => setTextoPesquisa("")} accessibilityLabel="Limpar pesquisa"><Ionicons name="close-circle" size={18} color="#7A7A7A" /></TouchableOpacity>}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtros}>
          {categorias.map((categoria) => (
            <TouchableOpacity key={categoria} onPress={() => setFiltroAtivo(categoria)} style={[styles.botaoFiltro, filtroAtivo === categoria && styles.botaoFiltroAtivo]} accessibilityRole="button" accessibilityState={{ selected: filtroAtivo === categoria }}>
              <Text style={[styles.textoFiltro, filtroAtivo === categoria && styles.textoFiltroAtivo]}>{categoria}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.tituloSecao}>Eventos próximos</Text>
        {carregando && <ActivityIndicator color="#063a70" style={styles.estado} />}
        {!!mensagem && <Text accessibilityRole="alert" style={styles.erro}>{mensagem}</Text>}
        {!carregando && !mensagem && eventosFiltrados.length === 0 && (
          <View style={styles.vazio}><Ionicons name="calendar-outline" size={28} color="#7A7A7A" /><Text style={styles.textoVazio}>Nenhum evento encontrado. Confira o mapa ou cadastre um evento.</Text></View>
        )}
        {eventosFiltrados.map((evento) => {
          const aberto = eventoAberto === evento.id;
          return (
            <TouchableOpacity key={evento.id} activeOpacity={0.8} onPress={() => alternarEvento(evento.id)} style={styles.cardEvento} accessibilityRole="button" accessibilityState={{ expanded: aberto }}>
              <View style={styles.linhaCard}>
                <View style={styles.iconeEvento}><Ionicons name="calendar" size={21} color="#063a70" /></View>
                <View style={styles.dadosEvento}>
                  <Text style={styles.categoria}>{evento.categoria}</Text>
                  <Text style={styles.nomeEvento}>{evento.nome}</Text>
                  <Text style={styles.infoEvento} numberOfLines={1}><Ionicons name="location-outline" size={13} color="#565b64" /> {evento.local || "Local a definir"}</Text>
                  {!!evento.dataEvento && <Text style={styles.infoEvento}><Ionicons name="calendar-outline" size={13} color="#565b64" /> {formatarDataEvento(evento.dataEvento)}</Text>}
                  <Text style={styles.infoEvento}><Ionicons name="time-outline" size={13} color="#565b64" /> {evento.horario || "Horário a definir"}</Text>
                </View>
                <Ionicons name={aberto ? "chevron-up" : "chevron-down"} size={19} color="#565b64" />
              </View>
              {aberto && evento.maiorDeIdade && <Text style={styles.restricao}>Evento restrito para maiores de 18 anos.</Text>}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: "#f7f8fa" },
  conteudo: { flex: 1 },
  conteudoInterno: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 30 },
  cabecalho: { minHeight: 64, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 },
  perfilTopo: { flexDirection: "row", alignItems: "center", flex: 1 },
  identificacao: { flexShrink: 1 },
  avatar: { width: 48, height: 48, borderRadius: 24, marginRight: 12 },
  saudacao: { fontSize: 13, color: "#4A4A4A" },
  cidade: { fontSize: 18, fontWeight: "bold", color: "#063a70" },
  botaoSair: { padding: 10 },
  caixaPesquisa: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderColor: "#d5d9e0", borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, height: 48, marginBottom: 16 },
  iconePesquisa: { marginRight: 8 },
  inputPesquisa: { flex: 1, fontSize: 14, color: "#1A1A1A" },
  filtros: { gap: 8, paddingBottom: 20 },
  botaoFiltro: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1, borderColor: "#d5d9e0", backgroundColor: "#fff" },
  botaoFiltroAtivo: { backgroundColor: "#063a70", borderColor: "#063a70" },
  textoFiltro: { fontSize: 12, fontWeight: "600", color: "#1A1A1A" },
  textoFiltroAtivo: { color: "#fff" },
  tituloSecao: { fontSize: 19, fontWeight: "bold", color: "#152238", marginBottom: 12 },
  estado: { marginVertical: 28 },
  erro: { color: "#a12828", fontSize: 14, lineHeight: 20, padding: 12 },
  vazio: { alignItems: "center", gap: 10, backgroundColor: "#fff", borderRadius: 14, padding: 24, borderWidth: 1, borderColor: "#e5e7eb" },
  textoVazio: { color: "#565b64", fontSize: 14, textAlign: "center", lineHeight: 20 },
  cardEvento: { backgroundColor: "#fff", borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: "#e5e7eb" },
  linhaCard: { flexDirection: "row", alignItems: "center" },
  iconeEvento: { width: 44, height: 44, borderRadius: 12, backgroundColor: "#edf2ff", alignItems: "center", justifyContent: "center", marginRight: 12 },
  dadosEvento: { flex: 1 },
  categoria: { fontSize: 11, fontWeight: "700", color: "#8737d7", marginBottom: 3 },
  nomeEvento: { fontSize: 16, fontWeight: "700", color: "#152238", marginBottom: 5 },
  infoEvento: { fontSize: 12, color: "#565b64", marginTop: 3 },
  restricao: { color: "#a12828", fontSize: 12, marginTop: 10, marginLeft: 56 },
});
