import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import MapaEventos from "../components/MapaEventos";
import { formatarDataEvento, listarEventos, type Evento } from "../utils/data";

const categorias = ["Todos", "Festa", "Shows", "Esportes", "Cultura", "Gastronomia", "Religioso"];

export default function MapaTela() {
  const [busca, setBusca] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("Todos");
  const [eventoSelecionado, setEventoSelecionado] = useState<Evento | null>(null);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;
    listarEventos()
      .then((resultado) => { if (ativo) setEventos(resultado); })
      .catch((error: Error) => { if (ativo) setMensagem(`Não foi possível carregar os eventos: ${error.message}`); })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, []);

  const eventosFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase();
    return eventos.filter((evento) => {
      const correspondeTexto = !termo || [evento.nome, evento.local, evento.categoria]
        .some((valor) => valor.toLocaleLowerCase().includes(termo));
      const correspondeCategoria = categoriaSelecionada === "Todos" ||
        evento.categoria.toLocaleLowerCase() === categoriaSelecionada.toLocaleLowerCase();
      return correspondeTexto && correspondeCategoria;
    });
  }, [busca, categoriaSelecionada, eventos]);

  return (
    <View style={styles.container}>
      <MapaEventos
        eventos={eventosFiltrados}
        aoSelecionar={setEventoSelecionado}
        aoLimparSelecao={() => setEventoSelecionado(null)}
      />
      <View style={styles.barraPesquisa}>
        <Feather name="search" size={20} color="#000" />
        <TextInput
          style={styles.inputPesquisa}
          placeholder="Buscar eventos ou local no mapa..."
          placeholderTextColor="#9CA3AF"
          value={busca}
          onChangeText={setBusca}
          accessibilityLabel="Buscar eventos ou local no mapa"
        />
        {busca.length > 0 && <TouchableOpacity onPress={() => setBusca("")} accessibilityLabel="Limpar busca">
          <Feather name="x" size={18} color="#9CA3AF" />
        </TouchableOpacity>}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.containerFiltros} contentContainerStyle={styles.conteudoFiltros}>
        {categorias.map((categoria) => {
          const ativo = categoriaSelecionada === categoria;
          return <TouchableOpacity key={categoria} style={[styles.chipFiltro, ativo && styles.chipFiltroAtivo]} onPress={() => setCategoriaSelecionada(categoria)}>
            <Text style={[styles.textoFiltro, ativo && styles.textoFiltroAtivo]}>{categoria}</Text>
          </TouchableOpacity>;
        })}
      </ScrollView>
      {carregando && <View style={styles.mensagem}><Text>Carregando eventos…</Text></View>}
      {!!mensagem && <View style={styles.mensagem}><Text style={styles.erro}>{mensagem}</Text></View>}
      {!!eventoSelecionado && <View style={styles.cardFlutuante}>
        <View style={styles.cardTopo}>
          <Text style={styles.cardCategoria}>{eventoSelecionado.categoria}</Text>
          <TouchableOpacity onPress={() => setEventoSelecionado(null)} accessibilityLabel="Fechar detalhes do evento">
            <Feather name="x" size={20} color="#000" />
          </TouchableOpacity>
        </View>
        <Text style={styles.cardTitulo}>{eventoSelecionado.nome}</Text>
        {!!eventoSelecionado.dataEvento && <View style={styles.cardLinhaInfo}><Feather name="calendar" size={14} color="#6b7280" /><Text style={styles.cardTextoInfo}>{formatarDataEvento(eventoSelecionado.dataEvento)}</Text></View>}
        <View style={styles.cardLinhaInfo}><Feather name="clock" size={14} color="#6b7280" /><Text style={styles.cardTextoInfo}>{eventoSelecionado.horario}</Text></View>
        <View style={styles.cardLinhaInfo}><Feather name="map-pin" size={14} color="#6b7280" /><Text style={styles.cardTextoInfo}>{eventoSelecionado.local}</Text></View>
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inputPesquisa: { flex: 1, fontSize: 14, color: "#111827" },
  barraPesquisa: { position: "absolute", top: 75, left: 16, right: 16, flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 12, paddingHorizontal: 14, height: 48, gap: 8, elevation: 5, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4 },
  containerFiltros: { position: "absolute", top: 136, left: 0, right: 0, maxHeight: 52 },
  conteudoFiltros: { paddingHorizontal: 16, gap: 8, alignItems: "center" },
  chipFiltro: { backgroundColor: "#FFFFFF", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: "#E5E7EB", elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.12, shadowRadius: 2 },
  chipFiltroAtivo: { backgroundColor: "#3730a3", borderColor: "#3730a3" },
  textoFiltro: { fontSize: 13, fontWeight: "600", color: "#374151" },
  textoFiltroAtivo: { color: "#FFFFFF" },
  mensagem: { position: "absolute", top: 194, left: 16, right: 16, borderRadius: 10, padding: 10, backgroundColor: "#ffffffee" },
  erro: { color: "#a12828", fontSize: 13 },
  cardFlutuante: { position: "absolute", bottom: 16, left: 16, right: 16, backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, borderWidth: 1, borderColor: "#E5E7EB", elevation: 6, shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.18, shadowRadius: 5 },
  cardTopo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  cardCategoria: { backgroundColor: "#e0e7ff", color: "#3730a3", fontSize: 12, fontWeight: "600", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  cardTitulo: { fontSize: 17, fontWeight: "bold", color: "#111827", marginBottom: 8 },
  cardLinhaInfo: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  cardTextoInfo: { fontSize: 13, color: "#4b5563", flex: 1 },
});
