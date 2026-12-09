import React from "react";
import { StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { formatarDataEvento, type Evento } from "../utils/data";

type Props = {
  eventos: Evento[];
  aoSelecionar: (evento: Evento) => void;
  aoLimparSelecao: () => void;
};

export default function MapaEventos({ eventos, aoSelecionar, aoLimparSelecao }: Props) {
  const primeiroEventoComCoordenadas = eventos.find((evento) => evento.latitude !== null && evento.longitude !== null);
  return (
    <View style={styles.container}>
      <MapView
        style={StyleSheet.absoluteFill}
        onPress={aoLimparSelecao}
        initialRegion={{
          latitude: primeiroEventoComCoordenadas?.latitude ?? -16.1887,
          longitude: primeiroEventoComCoordenadas?.longitude ?? -40.688,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        }}
      >
        {eventos.filter((evento) => evento.latitude !== null && evento.longitude !== null).map((evento) => (
          <Marker
            key={evento.id}
            coordinate={{ latitude: evento.latitude!, longitude: evento.longitude! }}
            title={evento.nome}
            description={[formatarDataEvento(evento.dataEvento), evento.local].filter(Boolean).join(" · ")}
            onPress={(event) => {
              event.stopPropagation();
              aoSelecionar(evento);
            }}
          />
        ))}
      </MapView>
      <View pointerEvents="none" style={styles.credito}>
        <Text style={styles.textoCredito}>Localização: © OpenStreetMap contributors</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  credito: { position: "absolute", bottom: 8, left: 8, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 3, backgroundColor: "#ffffffdd" },
  textoCredito: { color: "#344054", fontSize: 10 },
});
