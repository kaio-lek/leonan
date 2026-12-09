import React from "react";
import TelaPrincipal from "../../../screens/PrimeiraTela";
import { useAuth } from "../../../providers/AuthProvider";
import { supabase } from "../../../utils/supabase";

export default function InicioRoute() {
  const { session } = useAuth();
  const nomeUsuario = String(session?.user.user_metadata?.nome ?? "Usuário");

  return <TelaPrincipal
    aoSair={async () => { await supabase.auth.signOut(); }}
    nomeUsuario={nomeUsuario}
  />;
}
