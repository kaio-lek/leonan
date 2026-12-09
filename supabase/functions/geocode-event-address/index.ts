declare const Deno: {
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

let filaGeocodificacao: Promise<void> = Promise.resolve();
let ultimaConsultaGeocodificacao = 0;

function consultarProvedor(url: string): Promise<Response> {
  const consulta = filaGeocodificacao.then(async () => {
    const espera = Math.max(0, 2000 - (Date.now() - ultimaConsultaGeocodificacao));
    if (espera > 0) await new Promise((resolver) => setTimeout(resolver, espera));
    ultimaConsultaGeocodificacao = Date.now();
    return fetch(url, {
      headers: {
        Accept: "application/json",
        "Accept-Language": "pt-BR,pt;q=0.9",
        "User-Agent": "CruzeiroDoSul4.0/1.0",
      },
    });
  });
  filaGeocodificacao = consulta.then(() => undefined, () => undefined);
  return consulta;
}

function montarConsultasEndereco(endereco: string): string[] {
  const enderecoNormalizado = endereco.trim()
    .replace(/\bn[º°o]\s*/gi, "")
    .replace(/,\s*(?:s\/n|sem número)\s*(?=,|$)/gi, "")
    .replace(/\s+/g, " ")
    .replace(/\s*,\s*/g, ", ");
  const partes = enderecoNormalizado.split(",").map((parte) => parte.trim()).filter(Boolean);
  const semNumero = partes.filter((parte, indice) => !(indice > 0 && /^\d+[a-z]?$/i.test(parte)));
  const consultas = [enderecoNormalizado, semNumero.join(", ")];

  if (semNumero.length >= 2) {
    consultas.push([semNumero[0], semNumero[semNumero.length - 1]].join(", "));
  }
  if (semNumero.length >= 3) {
    consultas.push([semNumero[semNumero.length - 2], semNumero[semNumero.length - 1]].join(", "));
  }

  return [...new Set(consultas.filter((consulta) => consulta.length >= 5))];
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return Response.json({ error: "Método não permitido." }, { status: 405, headers: corsHeaders });
  }

  try {
    const { address } = await request.json();
    if (typeof address !== "string" || address.trim().length < 5 || address.length > 300) {
      return Response.json({ error: "Endereço inválido." }, { status: 400, headers: corsHeaders });
    }

    for (const consultaEndereco of montarConsultasEndereco(address)) {
      const query = new URLSearchParams({
        q: /\bbrasil\b/i.test(consultaEndereco) ? consultaEndereco : `${consultaEndereco}, Brasil`,
        limit: "1",
      });
      let result: Response;
      try {
        result = await consultarProvedor(`https://opengeocoder.net/api/v1/geocode?${query}`);
      } catch {
        return Response.json({ error: "Não foi possível conectar ao serviço de mapas. Tente novamente." }, { status: 502, headers: corsHeaders });
      }
      if (!result.ok) {
        console.warn("OpenGeocoder respondeu com status HTTP", result.status);
        return Response.json({ error: "O serviço de mapas está indisponível no momento.", providerStatus: result.status }, { status: 502, headers: corsHeaders });
      }

      const matches = await result.json();
      const primeiroResultado = Array.isArray(matches?.results) ? matches.results[0] : undefined;
      const longitude = Number(primeiroResultado?.lon);
      const latitude = Number(primeiroResultado?.lat);
      if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
        return Response.json({ latitude, longitude }, { headers: corsHeaders });
      }
    }

    return Response.json({ found: false, error: "Não foi possível localizar o endereço informado." }, { headers: corsHeaders });
  } catch {
    return Response.json({ error: "A solicitação de localização está inválida." }, { status: 400, headers: corsHeaders });
  }
});
