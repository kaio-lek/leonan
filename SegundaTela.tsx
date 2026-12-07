import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { Feather } from "@expo/vector-icons";
import TerceiraTela from "./TerceiraTela";
import TelaPrincipal from "./PrimeiraTela";
import { listarEventos, type Evento } from "./utils/data";
import { Alert } from "react-native";

type SegundaTelaProps = { aoSair: () => void; nomeUsuario: string };

export default function SegundaTela({ aoSair, nomeUsuario }: SegundaTelaProps) {
  const [tela, setTela] = useState<"inicio" | "mapa" | "meusEventos">("inicio");
  const [busca, setBusca] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("Todos");
  const categorias = ["Todos", "Festa", "Shows", "Esportes", "Cultura", "Gastronomia", "Religioso"];
  const [eventoSelecionado, setEventoSelecionado] = useState<any>(null);
  const [eventosMapa, setEventosMapa] = useState<Evento[]>([]);

  useEffect(() => {
    listarEventos().then(setEventosMapa).catch((error: Error) => Alert.alert("Não foi possível carregar os eventos", error.message));
  }, []);


  const eventosFiltrados = eventosMapa.filter((evento) => {
    const bateBusca =
      evento.nome.toLowerCase().includes(busca.toLowerCase()) ||
      evento.local.toLowerCase().includes(busca.toLowerCase()) ||
      evento.categoria.toLowerCase().includes(busca.toLowerCase());

    const bateCategoria = categoriaSelecionada === "Todos" || evento.categoria.toLowerCase() === categoriaSelecionada.toLowerCase();
    return bateBusca && bateCategoria;
  });


  if (tela === "inicio") return <TelaPrincipal aoMudarTela={setTela} aoSair={aoSair} nomeUsuario={nomeUsuario} />;
  if (tela === "meusEventos") {
    return <TerceiraTela aoMudarParaMapa={() => setTela("mapa")} aoMudarParaInicio={() => setTela("inicio")} />;
  }

  return (
    <View style={styles.container}>

      <MapView style={styles.map}
        onPress={() => setEventoSelecionado(null)}
        initialRegion={{
          latitude: -16.1887,
          longitude: -40.688,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,

        }}>

        {eventosFiltrados.filter((evento) => evento.latitude !== null && evento.longitude !== null).map((evento) => (
          <Marker key={evento.id}
            coordinate={{
              latitude: evento.latitude!,
              longitude: evento.longitude!,
            }}
            onPress={(e) => {
              e.stopPropagation();
              setEventoSelecionado(evento);
            }}
          />
        ))}
      </MapView>
      <View style={styles.barraPesquisa}>
        <Feather name="search" size={20} color="#000" />
        <TextInput
          style={styles.InputPesquisa}
          placeholder="Buscar eventos ou local no mapa..."
          placeholderTextColor="#9CA3AF"
          value={busca}
          onChangeText={setBusca}
        />
        {busca.length > 0 && (
          <TouchableOpacity onPress={() => setBusca("")}>
            <Feather name="x" size={18} color="#9CA3AF" />
          </TouchableOpacity>

        )}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.containerFiltros}
        contentContainerStyle={styles.conteudoFiltros}
      >
        {categorias.map((categoria) => {
          const ativo = categoriaSelecionada === categoria;
          return (
            <TouchableOpacity
              key={categoria}
              style={[styles.chipFiltro, ativo && styles.chipFiltroAtivo]}
              onPress={() => setCategoriaSelecionada(categoria)}
            >
              <Text style={[styles.textoFiltro, ativo && styles.textoFiltroAtivo]}>
                {categoria}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      {eventoSelecionado && (
        <View style={styles.cardFlutuante}>
          <View style={styles.cardTopo}>
            <Text style={styles.cardCategoria}> {eventoSelecionado.categoria}</Text>
            <TouchableOpacity onPress={() => setEventoSelecionado(null)}>
              <Feather name="x" size={20} color="#000" />
            </TouchableOpacity>
          </View>
          <Text style={styles.cardTitulo}> {eventoSelecionado.nome}</Text>

          <View style={styles.cardLinhaInfo}>
            <Feather name="clock" size={14} color="#6b7280" />
            <Text style={styles.cardTextoInfo}>{eventoSelecionado.horario}</Text>
          </View>

          <View style={styles.cardLinhaInfo}>
            <Feather name="map-pin" size={14} color="#6b7280" />
            <Text style={styles.cardTextoInfo} > {eventoSelecionado.local}</Text>
          </View>
        </View>
      )}


      <View style={styles.barraInferior}>
        <TouchableOpacity style={styles.itemMenu} onPress={() => setTela("inicio")}>
          <Feather name="home" size={24} color="#000" />
          <Text style={styles.textoMenu}>Início</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.itemMenu} onPress={() => setTela("mapa")}>
          <Feather name="map" size={24} color="#000" />
          <Text style={styles.textoMenu}>Mapa</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.itemMenu} onPress={() => setTela("meusEventos")}>
          <Feather name="calendar" size={24} color="#000" />
          <Text style={styles.textoMenu}>Meus eventos</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

}
const styles = StyleSheet.create({
  InputPesquisa: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
  },
  barraPesquisa: {
    position: "absolute",
    top: 75,
    left: 16,
    right: 72,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    gap: 8,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,

  },
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },

  barraInferior: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  itemMenu: {
    alignItems: "center",
    justifyContent: "center",
  },
  textoMenu: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#000000",
    marginTop: 4,
  },
  containerFiltros: {
    position: "absolute",
    top: 148,
    left: 0,
    right: 0,
  },
  conteudoFiltros: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chipFiltro: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },
  chipFiltroAtivo: {
    backgroundColor: "#3730a3",
    borderColor: "#3730a3",
  },
  textoFiltro: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  textoFiltroAtivo: {
    color: "#FFFFFF",
  },
  cardFlutuante: {
    position: "absolute",
    bottom: 86, // Fica 16px acima da barraInferior (que tem height: 70)
    left: 16,
    right: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
  },
  cardTopo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardCategoria: {
    backgroundColor: "#e0e7ff",
    color: "#3730a3",
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  cardTitulo: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
  },
  cardLinhaInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  cardTextoInfo: {
    fontSize: 13,
    color: "#4b5563",
    flex: 1,
  },
});
