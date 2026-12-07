import React, { useState } from 'react';
import { View, Text, TextInput, Image, ScrollView, TouchableOpacity, SafeAreaView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type TelaPrincipalProps = {
  aoMudarTela: (tela: 'mapa' | 'meusEventos') => void;
  aoSair: () => void;
  nomeUsuario: string;
};

export default function TelaPrincipal({ aoMudarTela, aoSair, nomeUsuario }: TelaPrincipalProps) {
  const imagemPerfil = require('./leonan.jpeg');
  const imagemSaoPedro = require('./festa-sao-pedro.jpeg');
  const imagemFestaJunina = require('./festa-junina.webp');
  const imagemMisterCrepe = require('./mister-crepe.png');

  const [filtroAtivo, setFiltroAtivo] = useState('Todos');
  const [textoPesquisa, setTextoPesquisa] = useState('');
  const [eventoAberto, setEventoAberto] = useState('');
  const [mostrarMaisDestaques, setMostrarMaisDestaques] = useState(false);
  const [perfilAberto, setPerfilAberto] = useState(false);

  const alternarEvento = (nome: string) => setEventoAberto(eventoAberto === nome ? '' : nome);
  const clicarVerMais = () => !mostrarMaisDestaques ? setMostrarMaisDestaques(true) : Alert.alert('Aviso', 'Não há mais eventos disponíveis para o dia.');

  const busca = textoPesquisa.toLowerCase();
  const mostrarSaoPedro = (filtroAtivo === 'Todos' || filtroAtivo === 'Festas') && ('festival de são pedro'.includes(busca) || 'centro'.includes(busca));
  const mostrarFestaJunina = (filtroAtivo === 'Todos' || filtroAtivo === 'Festas') && ('festa junina'.includes(busca) || 'cidade verde'.includes(busca));
  const mostrarMisterCrepe = (filtroAtivo === 'Todos' || filtroAtivo === 'Restaurante') && ('mister crepe'.includes(busca) || 'centro'.includes(busca));

  const Detalhes = ({ end, desc }: { end: string; desc: string }) => (
    <View style={s.caixaDetalhes}>
      <Text style={s.textoEndereco}>📍 {end}</Text>
      <Text style={s.textoDescricao}>{desc}</Text>
    </View>
  );

  if (perfilAberto) {
    return (
      <SafeAreaView style={s.tela}>
        <View style={s.perfilTopo}>
          <TouchableOpacity onPress={() => setPerfilAberto(false)} style={s.voltarPerfil} accessibilityRole="button" accessibilityLabel="Voltar">
            <Ionicons name="arrow-back" size={24} color="#063a70" />
          </TouchableOpacity>
          <Text style={s.perfilTitulo}>Meu perfil</Text>
        </View>
        <View style={s.perfilConteudo}>
          <Image source={imagemPerfil} style={s.perfilAvatar} />
          <Text style={s.perfilNome}>{nomeUsuario}</Text>
          <Text style={s.cidade}>Cruzeiro do Sul 4.0</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.tela}>
      <ScrollView style={s.conteudo} showsVerticalScrollIndicator={false}>
        <View style={s.cabecalho}>
          <View style={s.row}>
            <TouchableOpacity onPress={() => setPerfilAberto(true)} accessibilityRole="button" accessibilityLabel="Abrir perfil">
              <Image source={imagemPerfil} style={s.avatar} />
            </TouchableOpacity>
            <View>
              <Text style={s.saudacao}>Olá, {nomeUsuario}!</Text>
              <Text style={s.cidade}>Cruzeiro do Sul 4.0</Text>
            </View>
          </View>
          <TouchableOpacity onPress={aoSair} accessibilityRole="button" accessibilityLabel="Sair da conta"><Ionicons name="exit-outline" size={26} color="#1A1A1A" /></TouchableOpacity>
        </View>

        <View style={s.caixaPesquisa}>
          <Ionicons name="search" size={18} color="#7A7A7A" style={{ marginRight: 8 }} />
          <TextInput placeholder="Pesquisar eventos, festas, restaurantes..." placeholderTextColor="#7A7A7A" style={s.inputPesquisa} value={textoPesquisa} onChangeText={setTextoPesquisa} />
          {textoPesquisa.length > 0 && <TouchableOpacity onPress={() => setTextoPesquisa('')}><Ionicons name="close-circle" size={18} color="#7A7A7A" /></TouchableOpacity>}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
          {['Todos', 'Festas', 'Restaurante', 'Infantil'].map((item) => (
            <TouchableOpacity key={item} onPress={() => setFiltroAtivo(item)} style={[s.botaoFiltro, filtroAtivo === item && s.botaoFiltroAtivo]}>
              <Text style={[s.textoFiltro, filtroAtivo === item && { color: '#FFF' }]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={s.linhaTitulo}>
          <Text style={s.tituloSecao}>Sujestões para o seu perfil</Text>
          <TouchableOpacity onPress={clicarVerMais}><Text style={s.verMais}>Ver mais →</Text></TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
          <TouchableOpacity activeOpacity={0.8} onPress={() => alternarEvento('d1')} style={s.cardGrande}>
            <Image source={imagemSaoPedro} style={s.imagemGrande} />
            <View style={{ padding: 12 }}>
              <Text style={s.tituloEvento}>Festival de São Pedro</Text>
              <View style={s.linhaIcone}><Ionicons name="calendar-outline" size={14} color="#333" /><Text style={s.textoPequeno}>Hoje, 18:00 - 21:00</Text></View>
              {eventoAberto === 'd1' && <Detalhes end="Próximo a R. Júlio de Souza Figueiredo, 121-75 - Centro" desc="Celebração tradicional com apresentações culturais, comidas típicas e música ao vivo." />}
            </View>
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.8} onPress={() => alternarEvento('d2')} style={s.cardGrande}>
            <Image source={imagemFestaJunina} style={s.imagemGrande} />
            <View style={{ padding: 12 }}>
              <Text style={s.tituloEvento}>Quadrilha Junina</Text>
              <View style={s.linhaIcone}><Ionicons name="calendar-outline" size={14} color="#333" /><Text style={s.textoPequeno}>Amanhã, 19:00</Text></View>
              {eventoAberto === 'd2' && <Detalhes end="Próximo a Rua Acênio José da Costa, 305, Praça do Cidade Verde" desc="Arraiá comunitário com quadrilha, fogueira, bingo e pratos típicos da época." />}
            </View>
          </TouchableOpacity>

          {mostrarMaisDestaques && (
            <TouchableOpacity activeOpacity={0.8} onPress={() => alternarEvento('d3')} style={s.cardGrande}>
              <Image source={imagemMisterCrepe} style={[s.imagemGrande, { resizeMode: 'contain' }]} />
              <View style={{ padding: 12 }}>
                <Text style={s.tituloEvento}>Mister Crepe</Text>
                <View style={s.linhaIcone}><Ionicons name="calendar-outline" size={14} color="#333" /><Text style={s.textoPequeno}>Hoje, 18:00 - 23:00</Text></View>
                {eventoAberto === 'd3' && <Detalhes end="Avenida Olindo de Miranda - Centro" desc="Creperia artesanal com opções doces e salgadas, sucos naturais e ambiente climatizado." />}
              </View>
            </TouchableOpacity>
          )}
        </ScrollView>

        <Text style={s.subtitulo}>Eventos Próximos</Text>

        {!mostrarSaoPedro && !mostrarFestaJunina && !mostrarMisterCrepe && (
          <View style={s.avisoVazio}><Text style={{ fontSize: 13, color: '#7A7A7A', textAlign: 'center' }}>Nenhum evento encontrado para esta categoria ou pesquisa.</Text></View>
        )}

        {mostrarSaoPedro && (
          <TouchableOpacity activeOpacity={0.8} onPress={() => alternarEvento('l1')} style={s.cardLista}>
            <View style={s.row}>
              <Image source={imagemSaoPedro} style={s.imagemLista} />
              <View style={{ flex: 1 }}>
                <Text style={s.categoriaTag}>Festa religiosa</Text>
                <Text style={s.tituloEvento}>Festival de São Pedro</Text>
                <View style={s.linhaIcone}><Ionicons name="map-outline" size={13} color="#4A4A4A" /><Text style={s.textoPequeno}>Centro</Text></View>
                <View style={s.linhaIcone}><Ionicons name="time-outline" size={13} color="#4A4A4A" /><Text style={s.textoPequeno}>18:00 - 22:00</Text></View>
              </View>
            </View>
            {eventoAberto === 'l1' && <Detalhes end="Endereço: Próximo a R. Júlio de Souza Figueiredo, 121-75 - Centro" desc="Celebração tradicional com apresentações culturais, comidas típicas e música ao vivo." />}
          </TouchableOpacity>
        )}

        {mostrarFestaJunina && (
          <TouchableOpacity activeOpacity={0.8} onPress={() => alternarEvento('l2')} style={s.cardLista}>
            <View style={s.row}>
              <Image source={imagemFestaJunina} style={s.imagemLista} />
              <View style={{ flex: 1 }}>
                <Text style={s.categoriaTag}>Festa tradicional</Text>
                <Text style={s.tituloEvento}>Festa junina</Text>
                <View style={s.linhaIcone}><Ionicons name="map-outline" size={13} color="#4A4A4A" /><Text style={s.textoPequeno}>Cidade Verde</Text></View>
                <View style={s.linhaIcone}><Ionicons name="time-outline" size={13} color="#4A4A4A" /><Text style={s.textoPequeno}>19:00 - 00:00</Text></View>
              </View>
            </View>
            {eventoAberto === 'l2' && <Detalhes end="Endereço: Próximo a Rua Acênio José da Costa, 305, Praça do Cidade Verde" desc="Arraiá comunitário com quadrilha, fogueira, bingo e pratos típicos da época." />}
          </TouchableOpacity>
        )}

        {mostrarMisterCrepe && (
          <TouchableOpacity activeOpacity={0.8} onPress={() => alternarEvento('l3')} style={s.cardLista}>
            <View style={s.row}>
              <Image source={imagemMisterCrepe} style={[s.imagemLista, { resizeMode: 'contain' }]} />
              <View style={{ flex: 1 }}>
                <Text style={s.categoriaTag}>Restaurante</Text>
                <Text style={s.tituloEvento}>Mister Crepe</Text>
                <View style={s.linhaIcone}><Ionicons name="map-outline" size={13} color="#4A4A4A" /><Text style={s.textoPequeno}>Centro</Text></View>
                <View style={s.linhaIcone}><Ionicons name="time-outline" size={13} color="#4A4A4A" /><Text style={s.textoPequeno}>18:00 - 23:00</Text></View>
              </View>
            </View>
            {eventoAberto === 'l3' && <Detalhes end="Endereço: Avenida Olindo de Miranda - Centro" desc="Creperia artesanal com opções doces e salgadas, sucos naturais e ambiente climatizado." />}
          </TouchableOpacity>
        )}
      </ScrollView>

      <View style={s.menuInferior}>
        {[['home-outline', 'Início'], ['map-outline', 'Mapa'], ['calendar-outline', 'Meus eventos']].map(([icone, texto]) => (
          <TouchableOpacity key={texto} style={{ alignItems: 'center' }} onPress={() => {
            if (texto === 'Mapa') aoMudarTela('mapa');
            if (texto === 'Meus eventos') aoMudarTela('meusEventos');
          }}>
            <Ionicons name={icone as any} size={24} color="#1A1A1A" />
            <Text style={s.textoMenu}>{texto}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#F3EFF3' },
  conteudo: { flex: 1, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center' },
  cabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 506, marginBottom: 20 },
  perfilTopo: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingTop: 16, gap: 14 },
  voltarPerfil: { padding: 8 },
  perfilTitulo: { fontSize: 22, fontWeight: 'bold', color: '#091038' },
  perfilConteudo: { alignItems: 'center', paddingTop: 48 },
  perfilAvatar: { width: 112, height: 112, borderRadius: 56 },
  perfilNome: { fontSize: 22, fontWeight: 'bold', color: '#091038', marginTop: 16 },
  avatar: { width: 48, height: 48, borderRadius: 24, marginRight: 12 },
  saudacao: { fontSize: 13, color: '#4A4A4A' },
  cidade: { fontSize: 18, fontWeight: 'bold', color: '#19194D' },
  caixaPesquisa: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E2DFE2', borderRadius: 20, paddingHorizontal: 14, height: 42, marginBottom: 16 },
  inputPesquisa: { flex: 1, fontSize: 13, color: '#1A1A1A' },
  botaoFiltro: { paddingVertical: 6, paddingHorizontal: 18, borderRadius: 16, borderWidth: 1, borderColor: '#333', backgroundColor: '#FFF', marginRight: 8 },
  botaoFiltroAtivo: { backgroundColor: '#19194D', borderColor: '#19194D' },
  textoFiltro: { fontSize: 12, fontWeight: '600', color: '#1A1A1A' },
  linhaTitulo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  tituloSecao: { fontSize: 17, fontWeight: 'bold', color: '#1A1A1A' },
  verMais: { fontSize: 12, fontWeight: 'bold', color: '#19194D' },
  cardGrande: { width: 260, backgroundColor: '#FFF', borderRadius: 12, marginRight: 14, overflow: 'hidden' },
  imagemGrande: { width: '100%', height: 120, resizeMode: 'cover' },
  subtitulo: { fontSize: 14, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 10 },
  cardLista: { backgroundColor: '#FFF', borderRadius: 12, padding: 10, marginBottom: 12 },
  imagemLista: { width: 85, height: 75, borderRadius: 8, marginRight: 12, resizeMode: 'cover' },
  categoriaTag: { fontSize: 11, fontWeight: 'bold', color: '#5C3D99', alignSelf: 'flex-end' },
  tituloEvento: { fontSize: 14, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 4 },
  linhaIcone: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  textoPequeno: { fontSize: 11, color: '#4A4A4A', marginLeft: 5 },
  caixaDetalhes: { marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#EEE' },
  textoEndereco: { fontSize: 12, fontWeight: '600', color: '#19194D', marginBottom: 4 },
  textoDescricao: { fontSize: 12, color: '#4A4A4A', lineHeight: 17 },
  avisoVazio: { backgroundColor: '#FFF', padding: 20, borderRadius: 12, alignItems: 'center', marginBottom: 16 },
  menuInferior: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#FFF', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#E5E5E5' },
  textoMenu: { fontSize: 11, fontWeight: '600', color: '#1A1A1A', marginTop: 4 },
});
