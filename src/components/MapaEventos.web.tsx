import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { formatarDataEvento, type Evento } from "../utils/data";

type Props = {
  eventos: Evento[];
  aoSelecionar: (evento: Evento) => void;
  aoLimparSelecao: () => void;
};

export default function MapaEventos({ eventos, aoSelecionar, aoLimparSelecao }: Props) {
  const [eventoSelecionadoNoMapa, setEventoSelecionadoNoMapa] = useState<Evento | null>(null);
  const eventoComCoordenadas = eventos.find((evento) => evento.latitude !== null && evento.longitude !== null);
  const eventoNoMapa = eventoSelecionadoNoMapa && eventoSelecionadoNoMapa.latitude !== null && eventoSelecionadoNoMapa.longitude !== null && eventos.some((evento) => evento.id === eventoSelecionadoNoMapa.id)
    ? eventoSelecionadoNoMapa
    : eventoComCoordenadas ?? null;
  const mapaUrl = eventoNoMapa && eventoNoMapa.latitude !== null && eventoNoMapa.longitude !== null
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${eventoNoMapa.longitude - 0.012}%2C${eventoNoMapa.latitude - 0.009}%2C${eventoNoMapa.longitude + 0.012}%2C${eventoNoMapa.latitude + 0.009}&layer=mapnik&marker=${eventoNoMapa.latitude}%2C${eventoNoMapa.longitude}`
    : null;

  return (
    <View style={styles.container}>
      <View style={styles.mapBackdrop}>
        {mapaUrl ? React.createElement("iframe", {
          key: eventoNoMapa?.id,
          title: `Mapa do evento ${eventoNoMapa?.nome}`,
          src: mapaUrl,
          style: { border: 0, width: "100%", height: "100%" },
          loading: "lazy",
          referrerPolicy: "no-referrer",
        }) : <View style={styles.notice}>
          <Feather name="map" size={24} color="#315d87" />
          <Text style={styles.noticeTitle}>Mapa de eventos</Text>
          <Text style={styles.noticeText}>Cadastre um endereço válido para exibir o local no mapa.</Text>
        </View>}
      </View>
      <Text style={styles.attribution}>© OpenStreetMap contributors</Text>
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {eventos.length === 0 ? (
          <Text style={styles.empty}>Nenhum evento encontrado para esta busca.</Text>
        ) : eventos.map((evento) => (
          <TouchableOpacity key={evento.id} style={styles.event} onPress={() => { setEventoSelecionadoNoMapa(evento); aoLimparSelecao(); aoSelecionar(evento); }} accessibilityRole="button">
            <View style={styles.pin}><Feather name="map-pin" size={17} color="#fff" /></View>
            <View style={styles.eventCopy}>
              <Text style={styles.eventName}>{evento.nome}</Text>
              <Text style={styles.eventInfo}>{[evento.categoria, formatarDataEvento(evento.dataEvento), evento.horario].filter(Boolean).join(" · ")}</Text>
              <Text style={styles.eventInfo}>{evento.local}</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#667085" />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFill, backgroundColor: "#e7efe8" },
  mapBackdrop: { flex: 1, overflow: "hidden", alignItems: "center", justifyContent: "center", backgroundColor: "#e7efe8" },
  notice: { width: "82%", maxWidth: 420, alignItems: "center", borderRadius: 18, padding: 20, backgroundColor: "#ffffffed", gap: 8, elevation: 3 },
  noticeTitle: { color: "#15385d", fontSize: 18, fontWeight: "800" },
  noticeText: { color: "#566273", fontSize: 14, textAlign: "center", lineHeight: 20 },
  attribution: { paddingHorizontal: 8, paddingVertical: 3, fontSize: 10, color: "#344054", backgroundColor: "#fff" },
  list: { maxHeight: "36%", backgroundColor: "#f8fafc", borderTopWidth: 1, borderTopColor: "#d8dee8" },
  listContent: { padding: 12, gap: 8 },
  event: { minHeight: 72, flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, backgroundColor: "#fff", paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: "#e4e7ec" },
  pin: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: "#315d87" },
  eventCopy: { flex: 1, gap: 3 },
  eventName: { color: "#172b45", fontWeight: "700", fontSize: 15 },
  eventInfo: { color: "#596579", fontSize: 12 },
  empty: { padding: 18, textAlign: "center", color: "#596579" },
});
