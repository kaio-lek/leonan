import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Redirect, router } from "expo-router";
import TelaLogin from "../screens/TelaLogin";
import { useAuth } from "../providers/AuthProvider";
import { supabase } from "../utils/supabase";

export default function LoginRoute() {
  const { session, carregando } = useAuth();

  if (carregando) {
    return <View style={styles.carregando}><ActivityIndicator size="large" color="#063a70" /></View>;
  }
  if (session) return <Redirect href="/(private)/(tabs)/inicio" />;

  return (
    <TelaLogin
      aoCadastrar={() => router.push("/cadastro")}
      aoEntrar={async (email, senha) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (error) throw error;
      }}
    />
  );
}

const styles = StyleSheet.create({
  carregando: { flex: 1, backgroundColor: "#f7f8fa", alignItems: "center", justifyContent: "center" },
});
