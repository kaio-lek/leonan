import React, { useState } from "react";
import { View, StyleSheet, Text, ScrollView, TouchableOpacity, TextInput, Switch, KeyboardAvoidingView, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { atualizarEvento, criarEvento, excluirEvento as apagarEvento, formatarDataEvento, geocodificarEndereco, listarMeusEventos, montarEndereco, normalizarDataEvento, type Evento } from "../utils/data";

export default function TerceiraTela() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [carregandoEventos, setCarregandoEventos] = useState(true);
  const [mensagem, setMensagem] = useState("");
  const [eventoEditando, setEventoEditando] = useState<string | null>(null);

  React.useEffect(() => {
    let ativo = true;
    listarMeusEventos()
      .then((resultado) => { if (ativo) setEventos(resultado); })
      .catch((error: Error) => { if (ativo) setMensagem(`Erro ao carregar eventos: ${error.message}`); })
      .finally(() => { if (ativo) setCarregandoEventos(false); });
    return () => { ativo = false; };
  }, []);

  const [nomeNovo, setNomeNovo] = useState("");
  const [dataEventoNova, setDataEventoNova] = useState("");
  const [ruaNova, setRuaNova] = useState("");
  const [numeroNovo, setNumeroNovo] = useState("");
  const [bairroNovo, setBairroNovo] = useState("");
  const [cidadeNova, setCidadeNova] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("Festa");
  const [horarioNovo, setHorarioNovo] = useState("");
  const [restrito18, setRestrito18] = useState(false);
  const [confirmarEnderecoPublico, setConfirmarEnderecoPublico] = useState(false);

  const categoriasDisponiveis = ["Festa", "Shows", "Esportes", "Cultura", "Gastronomia", "Religioso"];

  async function salvarEvento() {
    if (!nomeNovo.trim()) {
      setMensagem("Informe o nome do evento antes de salvar.");
      return;
    }

    const dataEventoIso = dataEventoNova.trim() ? normalizarDataEvento(dataEventoNova) : null;
    if (dataEventoNova.trim() && !dataEventoIso) {
      setMensagem("Informe uma data válida no formato DD/MM/AAAA.");
      return;
    }
    if (!eventoEditando && !dataEventoIso) {
      setMensagem("Informe o dia do evento no formato DD/MM/AAAA.");
      return;
    }

    const enderecoEstruturado = montarEndereco({ rua: ruaNova, numero: numeroNovo, bairro: bairroNovo, cidade: cidadeNova });
    const algumCampoDeEndereco = Boolean(ruaNova.trim() || numeroNovo.trim() || bairroNovo.trim() || cidadeNova.trim());
    if ((!eventoEditando && !enderecoEstruturado) ||
        (algumCampoDeEndereco && (!ruaNova.trim() || !bairroNovo.trim() || !cidadeNova.trim()))) {
      setMensagem("Informe rua, bairro e cidade. O número é opcional.");
      return;
    }

    try {
      const eventoAtual = eventos.find((evento) => evento.id === eventoEditando);
      const local = enderecoEstruturado || eventoAtual?.local || "Local a definir";
      const enderecoSemAlteracao = eventoAtual?.local === local;
      const temCoordenadasSalvas = eventoAtual && eventoAtual.latitude !== null && eventoAtual.longitude !== null;
      const precisaGeocodificar = !enderecoSemAlteracao || !temCoordenadasSalvas;
      if (precisaGeocodificar && !confirmarEnderecoPublico) {
        setMensagem("Confirme que o endereço é de um local público antes de enviá-lo ao OpenStreetMap.");
        return;
      }
      const coordenadas = !precisaGeocodificar && eventoAtual
        ? { latitude: eventoAtual.latitude, longitude: eventoAtual.longitude }
        : await geocodificarEndereco(local);
      const novoEvento = {
        nome: nomeNovo,
        categoria: categoriaSelecionada,
        dataEvento: dataEventoIso,
        horario: horarioNovo.trim() || "00:00 - 00:00",
        local,
        rua: ruaNova.trim(),
        numero: numeroNovo.trim(),
        bairro: bairroNovo.trim(),
        cidade: cidadeNova.trim(),
        maiorDeIdade: restrito18,
        ...coordenadas,
      };
      if (eventoEditando) {
        const atualizado = await atualizarEvento(eventoEditando, novoEvento);
        setEventos((atuais) => atuais.map((evento) => evento.id === atualizado.id ? atualizado : evento));
        setMensagem("Evento atualizado.");
      } else {
        const salvo = await criarEvento(novoEvento);
        setEventos((atuais) => [salvo, ...atuais]);
        setMensagem("Evento criado.");
      }
    } catch (error) {
      setMensagem(error instanceof Error ? error.message : "Não foi possível salvar o evento. Tente novamente.");
      return;
    }
    setNomeNovo("");
    setDataEventoNova("");
    setRuaNova("");
    setNumeroNovo("");
    setBairroNovo("");
    setCidadeNova("");
    setCategoriaSelecionada("Festa");
    setHorarioNovo("");
    setRestrito18(false);
    setConfirmarEnderecoPublico(false);
    setEventoEditando(null);
  }

  async function excluirEvento(id: string) {
    try {
      await apagarEvento(id);
      setEventos((atuais) => atuais.filter((evento) => evento.id !== id));
    } catch (error) {
      setMensagem(error instanceof Error ? error.message : "Não foi possível excluir o evento. Tente novamente.");
    }
  }

  function editarEvento(evento: Evento) {
    setEventoEditando(evento.id);
    setNomeNovo(evento.nome);
    setDataEventoNova(formatarDataEvento(evento.dataEvento));
    setRuaNova(evento.rua);
    setNumeroNovo(evento.numero);
    setBairroNovo(evento.bairro);
    setCidadeNova(evento.cidade);
    setCategoriaSelecionada(evento.categoria);
    setHorarioNovo(evento.horario);
    setRestrito18(evento.maiorDeIdade);
    setMensagem("");
  }

  return (
    <KeyboardAvoidingView style={styles.telaInteira} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      >
        <Text style={styles.title}>Meus Eventos Cadastrados</Text>

        {carregandoEventos && <Text style={{ color: "#6b7280", marginBottom: 12 }}>Carregando eventos...</Text>}
        {!!mensagem && <Text accessibilityRole="alert" style={styles.mensagem}>{mensagem}</Text>}

        {eventos.map((evento) => (
          <View key={evento.id} style={styles.card}>
            <View style={styles.topo}>
              <Text style={styles.categoriaCard}>{evento.categoria}</Text>
              <Text style={styles.horario}>{[formatarDataEvento(evento.dataEvento), evento.horario].filter(Boolean).join(" · ")}</Text>
            </View>
            <Text style={styles.nome}>{evento.nome}</Text>
            <Text style={styles.local}>{evento.local}</Text>
            {evento.maiorDeIdade && (
              <Text style={styles.badge18}>Restrito para +18</Text>
            )}

            <View style={styles.botao}>
              <TouchableOpacity style={styles.botaoEditar} onPress={() => editarEvento(evento)}>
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
          <Text style={styles.formTitulo}>{eventoEditando ? "Editar evento" : "Adicione Um Novo Evento"}</Text>

          <Text style={styles.titulo2}>Nome do Evento</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Ex.: After Party" 
            placeholderTextColor="#9ca3af" 
            value={nomeNovo} 
            onChangeText={setNomeNovo}
          />

          <Text style={styles.titulo2}>Data do evento</Text>
          <TextInput
            style={styles.input}
            placeholder="DD/MM/AAAA"
            placeholderTextColor="#9ca3af"
            keyboardType="number-pad"
            maxLength={10}
            value={dataEventoNova}
            onChangeText={(texto) => {
              const digitos = texto.replace(/\D/g, "").slice(0, 8);
              const dataFormatada = digitos.length > 4
                ? `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`
                : digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos;
              setDataEventoNova(dataFormatada);
            }}
            accessibilityLabel="Data do evento, dia mês e ano"
          />

          <Text style={styles.titulo2}>Endereço do evento</Text>
          <TextInput
            style={styles.input}
            placeholder="Rua ou avenida"
            placeholderTextColor="#9ca3af"
            value={ruaNova}
            onChangeText={setRuaNova}
            accessibilityLabel="Rua do evento"
          />
          <View style={styles.enderecoLinha}>
            <TextInput
              style={[styles.input, styles.numeroInput]}
              placeholder="Número (opcional)"
              placeholderTextColor="#9ca3af"
              value={numeroNovo}
              onChangeText={setNumeroNovo}
              accessibilityLabel="Número do endereço"
            />
            <TextInput
              style={[styles.input, styles.bairroInput]}
              placeholder="Bairro"
              placeholderTextColor="#9ca3af"
              value={bairroNovo}
              onChangeText={setBairroNovo}
              accessibilityLabel="Bairro do evento"
            />
          </View>
          <TextInput
            style={styles.input}
            placeholder="Cidade"
            placeholderTextColor="#9ca3af"
            value={cidadeNova}
            onChangeText={setCidadeNova}
            accessibilityLabel="Cidade do evento"
          />

          <View style={styles.confirmacaoEndereco}>
            <Switch
              value={confirmarEnderecoPublico}
              onValueChange={setConfirmarEnderecoPublico}
              accessibilityLabel="Confirmo que o endereço é público e autorizo o envio ao OpenStreetMap"
            />
            <Text style={styles.textoConfirmacaoEndereco}>
              Confirmo que é um local público e autorizo enviar o endereço ao OpenStreetMap para localizar o evento.
            </Text>
          </View>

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

          <TouchableOpacity style={styles.botaoCadastrar} onPress={salvarEvento}>
            <Text style={styles.textoBotaoCadastrar}>{eventoEditando ? "Salvar alterações" : "Criar Evento"}</Text>
          </TouchableOpacity>
          {!!eventoEditando && <TouchableOpacity style={styles.botaoCancelar} onPress={() => { setEventoEditando(null); setNomeNovo(""); setDataEventoNova(""); setRuaNova(""); setNumeroNovo(""); setBairroNovo(""); setCidadeNova(""); setHorarioNovo(""); setRestrito18(false); setConfirmarEnderecoPublico(false); }}>
            <Text style={styles.textoBotaoCancelar}>Cancelar edição</Text>
          </TouchableOpacity>}
        </View>

      </ScrollView>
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
  mensagem: { color: "#a12828", fontSize: 14, lineHeight: 20, marginBottom: 12 },
  botaoCancelar: { alignItems: "center", paddingVertical: 12, marginTop: 8 },
  textoBotaoCancelar: { color: "#4b5563", fontWeight: "700" },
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
  enderecoLinha: { flexDirection: "row", gap: 10 },
  numeroInput: { flex: 0.85 },
  bairroInput: { flex: 1.5 },
  confirmacaoEndereco: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 8 },
  textoConfirmacaoEndereco: { flex: 1, color: "#475467", fontSize: 12, lineHeight: 17 },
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
