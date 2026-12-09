import React from "react";
import { Redirect, router } from "expo-router";
import TelaCadastro from "../screens/TelaCadastro";
import { useAuth } from "../providers/AuthProvider";
import { supabase } from "../utils/supabase";

export default function CadastroRoute() {
  const { session, carregando } = useAuth();
  if (carregando) return null;
  if (session) return <Redirect href="/(private)/(tabs)/inicio" />;

  return (
    <TelaCadastro
      aoVoltarParaLogin={() => router.replace("/")}
      aoConcluirCadastro={async ({ nome, email, senha, interesses }) => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: { data: { nome, interesses } },
        });
        if (error) throw error;
        return { precisaConfirmarEmail: !data.session };
      }}
    />
  );
}
