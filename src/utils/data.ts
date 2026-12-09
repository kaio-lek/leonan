import { supabase } from "./supabase";

export type Evento = {
  id: string;
  nome: string;
  categoria: string;
  dataEvento: string | null;
  horario: string;
  local: string;
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  maiorDeIdade: boolean;
  latitude: number | null;
  longitude: number | null;
};

type EventoDb = {
  id: string;
  name: string;
  category: string;
  event_date: string | null;
  schedule: string;
  address: string;
  street: string;
  house_number: string;
  neighborhood: string;
  city: string;
  age_restricted: boolean;
  latitude: number | null;
  longitude: number | null;
};

export function montarEndereco(endereco: Pick<Evento, "rua" | "numero" | "bairro" | "cidade">): string {
  return [
    endereco.rua.trim(),
    endereco.numero.trim() ? `nº ${endereco.numero.trim()}` : "",
    endereco.bairro.trim(),
    endereco.cidade.trim(),
  ].filter(Boolean).join(", ");
}

export function normalizarDataEvento(data: string): string | null {
  const correspondencia = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data.trim());
  if (!correspondencia) return null;
  const dia = Number(correspondencia[1]);
  const mes = Number(correspondencia[2]);
  const ano = Number(correspondencia[3]);
  const dataValidada = new Date(Date.UTC(ano, mes - 1, dia));
  if (dataValidada.getUTCFullYear() !== ano || dataValidada.getUTCMonth() !== mes - 1 || dataValidada.getUTCDate() !== dia) return null;
  return `${String(ano).padStart(4, "0")}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

export function formatarDataEvento(data: string | null): string {
  if (!data) return "";
  const correspondencia = /^(\d{4})-(\d{2})-(\d{2})/.exec(data);
  return correspondencia ? `${correspondencia[3]}/${correspondencia[2]}/${correspondencia[1]}` : data;
}

const fromDb = (event: EventoDb): Evento => ({
  id: event.id,
  nome: event.name,
  categoria: event.category,
  dataEvento: event.event_date ?? null,
  horario: event.schedule,
  local: montarEndereco({
    rua: event.street ?? "",
    numero: event.house_number ?? "",
    bairro: event.neighborhood ?? "",
    cidade: event.city ?? "",
  }) || event.address,
  rua: event.street ?? "",
  numero: event.house_number ?? "",
  bairro: event.neighborhood ?? "",
  cidade: event.city ?? "",
  maiorDeIdade: event.age_restricted,
  latitude: event.latitude,
  longitude: event.longitude,
});

export async function listarEventos(): Promise<Evento[]> {
  const { data, error } = await supabase.from("events").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data as EventoDb[]).map(fromDb);
}

export async function listarMeusEventos(): Promise<Evento[]> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) return [];
  const { data, error } = await supabase.from("events").select("*").eq("owner_id", user.id).order("created_at", { ascending: false });
  if (error) throw error;
  return (data as EventoDb[]).map(fromDb);
}

export async function geocodificarEndereco(endereco: string): Promise<{ latitude: number; longitude: number }> {
  // Reaproveita a posição de outro evento com o mesmo endereço antes de chamar o serviço externo.
  const { data: coordenadasSalvas } = await supabase.from("events")
    .select("latitude, longitude")
    .eq("address", endereco)
    .limit(1)
    .maybeSingle();
  if (typeof coordenadasSalvas?.latitude === "number" && typeof coordenadasSalvas.longitude === "number") {
    return { latitude: coordenadasSalvas.latitude, longitude: coordenadasSalvas.longitude };
  }

  const { data, error } = await supabase.functions.invoke("geocode-event-address", {
    body: { address: endereco },
  });
  if (error) throw new Error(`Não foi possível localizar o endereço no mapa: ${error.message}`);
  if (!data || typeof data.latitude !== "number" || typeof data.longitude !== "number") {
    throw new Error("Não encontramos esse endereço. Confira rua, número, bairro e cidade.");
  }
  return { latitude: data.latitude, longitude: data.longitude };
}

export async function criarEvento(input: Omit<Evento, "id">): Promise<Evento> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Entre na sua conta para criar um evento.");
  const { data, error } = await supabase.from("events").insert({
    owner_id: user.id,
    name: input.nome,
    category: input.categoria,
    event_date: input.dataEvento,
    address: input.local,
    street: input.rua,
    house_number: input.numero,
    neighborhood: input.bairro,
    city: input.cidade,
    schedule: input.horario,
    age_restricted: input.maiorDeIdade,
    latitude: input.latitude,
    longitude: input.longitude,
  }).select("*").single();
  if (error) throw error;
  return fromDb(data as EventoDb);
}

export async function atualizarEvento(id: string, input: Omit<Evento, "id">): Promise<Evento> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Entre na sua conta para editar um evento.");
  const { data, error } = await supabase.from("events").update({
    name: input.nome,
    category: input.categoria,
    event_date: input.dataEvento,
    address: input.local,
    street: input.rua,
    house_number: input.numero,
    neighborhood: input.bairro,
    city: input.cidade,
    schedule: input.horario,
    age_restricted: input.maiorDeIdade,
    latitude: input.latitude,
    longitude: input.longitude,
  }).eq("id", id).eq("owner_id", user.id).select("*").single();
  if (error) throw error;
  return fromDb(data as EventoDb);
}

export type Perfil = { id: string; nome: string; interesses: string[] };

export async function obterMeuPerfil(): Promise<Perfil> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Nenhum usuário está conectado.");
  const { data, error } = await supabase.from("profiles").select("id, full_name, interests").eq("id", user.id).maybeSingle();
  if (error) throw error;
  if (!data) {
    const { data: perfilCriado, error: erroCriacao } = await supabase.from("profiles").upsert({
      id: user.id,
      full_name: String(user.user_metadata?.nome ?? ""),
      interests: Array.isArray(user.user_metadata?.interesses) ? user.user_metadata.interesses : [],
    }).select("id, full_name, interests").single();
    if (erroCriacao) throw erroCriacao;
    return { id: perfilCriado.id, nome: perfilCriado.full_name, interesses: perfilCriado.interests ?? [] };
  }
  return { id: data.id, nome: data.full_name, interesses: data.interests ?? [] };
}

export async function atualizarMeuPerfil(input: { nome: string; interesses: string[] }): Promise<Perfil> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Nenhum usuário está conectado.");
  const { data, error } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: input.nome.trim(),
    interests: input.interesses,
    updated_at: new Date().toISOString(),
  }).select("id, full_name, interests").single();
  if (error) throw error;
  const { error: metadataError } = await supabase.auth.updateUser({ data: { nome: input.nome.trim(), interesses: input.interesses } });
  if (metadataError) throw metadataError;
  return { id: data.id, nome: data.full_name, interesses: data.interests ?? [] };
}

export async function excluirEvento(id: string): Promise<void> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Entre na sua conta para excluir um evento.");
  const { error } = await supabase.from("events").delete().eq("id", id).eq("owner_id", user.id);
  if (error) throw error;
}
