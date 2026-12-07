import React, { useState } from "react";
import { View, StyleSheet, Text, ScrollView, TouchableOpacity, TextInput, Switch, KeyboardAvoidingView, Keyboard, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Alert } from "react-native";
import { criarEvento, excluirEvento as apagarEvento, listarMeusEventos, type Evento } from "./utils/data";

type TerceiraTelaProps = {
  aoMudarParaMapa: () => void;
  aoMudarParaInicio: () => void;
};

export default function TerceiraTela({ aoMudarParaMapa, aoMudarParaInicio }: TerceiraTelaProps) {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [carregandoEventos, setCarregandoEventos] = useState(true);
  const [tecladoVisivel, setTecladoVisivel] = useState(false);

  React.useEffect(() => {
    listarMeusEventos().then(setEventos).catch((error: Error) => Alert.alert("Erro ao carregar eventos", error.message)).finally(() => setCarregandoEventos(false));
  }, []);

  React.useEffect(() => {
    const mostrar = Keyboard.addListener("keyboardDidShow", () => setTecladoVisivel(true));
    const ocultar = Keyboard.addListener("keyboardDidHide", () => setTecladoVisivel(false));
    return () => {
      mostrar.remove();
      ocultar.remove();
    };
  }, []);

  const [nomeNovo, setNomeNovo] = useState("");
  const [enderecoNovo, setEnderecoNovo] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("Festa");
  const [horarioNovo, setHorarioNovo] = useState("");
  const [restrito18, setRestrito18] = useState(false);

  const categoriasDisponiveis = ["Festa", "Shows", "Esportes", "Cultura", "Gastronomia", "Religioso"];

  async function adicionarEvento() {
    if (!nomeNovo.trim()) return;

    const novoEvento = {
      nome: nomeNovo,
      categoria: categoriaSelecionada,
      horario: horarioNovo.trim() || "00:00 - 00:00",
      local: enderecoNovo || "Local A Definir",
      maiorDeIdade: restrito18,
      latitude: null,
      longitude: null,
    };

    try {
      const salvo = await criarEvento(novoEvento);
      setEventos((atuais) => [salvo, ...atuais]);
    } catch (error) {
      Alert.alert("Não foi possível salvar o evento", error instanceof Error ? error.message : "Tente novamente.");
      return;
    }
    setNomeNovo("");
    setEnderecoNovo("");
    setCategoriaSelecionada("Festa");
    setHorarioNovo("");
    setRestrito18(false);
  }

  async function excluirEvento(id: string) {
    try {
      await apagarEvento(id);
      setEventos((atuais) => atuais.filter((evento) => evento.id !== id));
    } catch (error) {
      Alert.alert("Não foi possível excluir", error instanceof Error ? error.message : "Tente novamente.");
    }
  }

  return (
    <KeyboardAvoidingView style={styles.telaInteira} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 90 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      >
        <Text style={styles.title}>Meus Eventos Cadastrados</Text>

        {carregandoEventos && <Text style={{ color: "#6b7280", marginBottom: 12 }}>Carregando eventos...</Text>}

        {eventos.map((evento) => (
          <View key={evento.id} style={styles.card}>
            <View style={styles.topo}>
              <Text style={styles.categoriaCard}>{evento.categoria}</Text>
              <Text style={styles.horario}>{evento.horario}</Text>
            </View>
            <Text style={styles.nome}>{evento.nome}</Text>
            <Text style={styles.local}>{evento.local}</Text>
            {evento.maiorDeIdade && (
              <Text style={styles.badge18}>Restrito para +18</Text>
            )}

            <View style={styles.botao}>
              <TouchableOpacity style={styles.botaoEditar}>
                <Text style={styles.textoBotaoEditar}>Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoExcluir}
                onPress={() => excluirEvento(evento.id)}
              >
                <Text style={styles.textoBotaoExcluir}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Formulário Completo */}
        <View style={styles.formulario}>
          <Text style={styles.formTitulo}>Adicione Um Novo Evento</Text>

          <Text style={styles.titulo2}>Nome do Evento</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Ex.: After Party" 
            placeholderTextColor="#9ca3af" 
            value={nomeNovo} 
            onChangeText={setNomeNovo}
          />

          <Text style={styles.titulo2}>Endereço</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Rua, Bairro, Número" 
            placeholderTextColor="#9ca3af"
            value={enderecoNovo}
            onChangeText={setEnderecoNovo}
          />

          {/* Seleção de Categorias */}
          <Text style={styles.titulo2}>Categoria</Text>
          <View style={styles.categoriaContainer}>
            {categoriasDisponiveis.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.opcaoCategoria,
                  categoriaSelecionada === cat && styles.opcaoCategoriaAtiva,
                ]}
                onPress={() => setCategoriaSelecionada(cat)}
              >
                <Text
                  style={[
                    styles.textoCategoriaOpcao,
                    categoriaSelecionada === cat && styles.textoCategoriaAtiva,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Horário de Funcionamento (Texto livre com ícone de relógio) */}
          <Text style={styles.titulo2}>Horário de Funcionamento</Text>
          <View style={styles.inputComIcone}>
            <Feather name="clock" size={20} color="#6b7280" style={styles.iconeInput} />
            <TextInput 
              style={styles.inputInterno} 
              placeholder="00:00 - 00:00" 
              placeholderTextColor="#9ca3af"
              value={horarioNovo}
              onChangeText={setHorarioNovo}
            />
          </View>

          {/* Switch Restrito para +18 */}
          <View style={styles.switchContainer}>
            <View>
              <Text style={styles.titulo2}>Restrito para +18?</Text>
              <Text style={styles.subtextoSwitch}>Necessário documentos na entrada.</Text>
            </View>
            <Switch
              value={restrito18}
              onValueChange={setRestrito18}
              trackColor={{ false: "#d1d5db", true: "#818cf8" }}
              thumbColor={restrito18 ? "#4f46e5" : "#f4f3f4"}
            />
          </View>

          <TouchableOpacity style={styles.botaoCadastrar} onPress={adicionarEvento}>
            <Text style={styles.textoBotaoCadastrar}>Criar Evento</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* Barra Inferior */}
      {!tecladoVisivel && <View style={styles.barraInferior}>
        <TouchableOpacity style={styles.itemMenu} onPress={aoMudarParaInicio}>
          <Feather name="home" size={24} color="#000" />
          <Text style={styles.textoMenu}>Início</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.itemMenu} onPress={aoMudarParaMapa}>
          <Feather name="map" size={24} color="#000" />
          <Text style={styles.textoMenu}>Mapa</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.itemMenu}>
          <Feather name="calendar" size={24} color="#3730a3" />
          <Text style={[styles.textoMenu, { color: "#3730a3" }]}>Meus eventos</Text>
        </TouchableOpacity>
      </View>}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  telaInteira: {
    flex: 1,
    backgroundColor: "#F9F9FB",
  },
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 50,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  topo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  categoriaCard: {
    backgroundColor: "#e0e7ff",
    color: "#3730a3",
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  horario: {
    fontSize: 12,
    color: "#6b7280",
  },
  nome: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  local: {
    fontSize: 13,
    color: "#4b5563",
    marginBottom: 14,
  },
  badge18: {
    fontSize: 11,
    color: "#b91c1c",
    backgroundColor: "#fee2e2",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 10,
    overflow: 'hidden',
  },
  botao: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  botaoEditar: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoBotaoEditar: {
    color: "#374151",
    fontWeight: "600",
    fontSize: 13,
  },
  botaoExcluir: {
    flex: 1,
    backgroundColor: "#dd3535",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoBotaoExcluir: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 13,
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
  formulario: {
    marginTop: 20,
    backgroundColor: '#ffffff',
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
  },
  formTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 14,
    textAlign: 'center',
  },
  titulo2: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4b5563',
    marginBottom: 4,
  },
  subtextoSwitch: {
    fontSize: 11,
    color: '#9ca3af',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 12,
    backgroundColor: '#f9fafb',
  },
  categoriaContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  opcaoCategoria: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb',
  },
  opcaoCategoriaAtiva: {
    backgroundColor: '#e0e7ff',
    borderColor: '#4f46e5',
  },
  textoCategoriaOpcao: {
    fontSize: 13,
    color: '#4b5563',
    fontWeight: '500',
  },
  textoCategoriaAtiva: {
    color: '#3730a3',
    fontWeight: 'bold',
  },
  inputComIcone: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#f9fafb',
    marginBottom: 12,
    paddingHorizontal: 10,
  },
  iconeInput: {
    marginRight: 8,
  },
  inputInterno: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1f2937',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f9fafb',
  },
  botaoCadastrar: {
    backgroundColor: '#665fe4',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  textoBotaoCadastrar: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
