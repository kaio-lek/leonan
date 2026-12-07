import React, { useEffect, useState } from "react";
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from "react-native";
import type { Session } from "@supabase/supabase-js";
import SegundaTela from "./SegundaTela";
import TelaLogin from "./TelaLogin";
import TelaCadastro from "./TelaCadastro";
import { supabase } from "./utils/supabase";

export default function App() {
  const [tela, setTela] = useState<"login" | "cadastro">("login");
  const [session, setSession] = useState<Session | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!ativo) return;
      if (error) console.warn("Não foi possível restaurar a sessão.", error.message);
      setSession(data.session);
      setCarregando(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, novaSessao) => {
      setSession(novaSessao);
    });

    return () => {
      ativo = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  if (carregando) {
    return <View style={styles.carregando}><ActivityIndicator size="large" color="#063a70" /><Text style={styles.carregandoTexto}>Conectando...</Text></View>;
  }

  if (session) {
    return <SegundaTela aoSair={async () => { await supabase.auth.signOut(); }} nomeUsuario={String(session.user.user_metadata?.nome ?? "Usuário")} />;
  }

  if (tela === "cadastro") {
    return <TelaCadastro aoVoltarParaLogin={() => setTela("login")} aoConcluirCadastro={async ({ nome, email, senha, interesses }) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: senha,
        options: { data: { nome, interesses } },
      });
      if (error) throw error;
      if (!data.session) return { precisaConfirmarEmail: true };
      return { precisaConfirmarEmail: false };
    }} />;
  }

  return <TelaLogin
    aoCadastrar={() => setTela("cadastro")}
    aoEntrar={async (email, senha) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
      if (error) throw error;
    }}
    aoEsquecerSenha={async (email) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
    }}
  />;
}

const styles = StyleSheet.create({
  carregando: { flex: 1, backgroundColor: "#f7f8fa", alignItems: "center", justifyContent: "center", gap: 12 },
  carregandoTexto: { color: "#344054", fontSize: 15 },
});
