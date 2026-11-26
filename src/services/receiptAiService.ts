import { Platform } from 'react-native';
import { NovoMedicamentoInput } from '../context/MedicationsContext';
import { PeriodoDia, TipoUso } from '../types/models';

export interface MedicamentoExtraidoReceita {
  idTemp: string;
  nome: string;
  dosagem: string;
  qtdComprimidosPorDose: number;
  estoqueAtual?: number;
  horario: string;
  periodo: PeriodoDia;
  tipoUso: TipoUso;
  observacao?: string;
}

export interface ResultadoExtracaoReceita {
  medicamentos: MedicamentoExtraidoReceita[];
  origem: 'gemini' | 'fallback_prototipo';
}

/**
 * Os 4 medicamentos padrão extraídos da receita demonstrativa do protótipo no Figma
 * (frames 130:2 "Prescrição na prática - 4 fármacos" e 132:2 "Adicionar medicação - Receita com 4 medicamentos").
 */
export const MEDICAMENTOS_PADRAO_RECEITA_FIGMA: MedicamentoExtraidoReceita[] = [
  {
    idTemp: 'rec-med-1',
    nome: 'Losartana',
    dosagem: '50 mg',
    qtdComprimidosPorDose: 1,
    horario: '',
    periodo: 'Não selecionado',
    tipoUso: 'Uso contínuo',
    observacao: 'Tomar 1 cp VO de 12/12h',
  },
  {
    idTemp: 'rec-med-2',
    nome: 'Clortalidona',
    dosagem: '25 mg',
    qtdComprimidosPorDose: 1,
    horario: '08:00',
    periodo: 'Manhã',
    tipoUso: 'Uso contínuo',
    observacao: 'Tomar 1 cp VO pela manhã',
  },
  {
    idTemp: 'rec-med-3',
    nome: 'Anlodipino',
    dosagem: '10 mg',
    qtdComprimidosPorDose: 1,
    horario: '20:00',
    periodo: 'Noite',
    tipoUso: 'Uso contínuo',
    observacao: 'Tomar 01 cp VO à noite',
  },
  {
    idTemp: 'rec-med-4',
    nome: 'Espironolactona',
    dosagem: '25 mg',
    qtdComprimidosPorDose: 1,
    horario: '',
    periodo: 'Não selecionado',
    tipoUso: 'Uso contínuo',
    observacao: 'Tomar 1 cp VO pela manhã e 1 comprimido à tarde',
  },
];

function sanitizarPeriodo(valor: unknown): PeriodoDia {
  if (
    valor === 'Manhã' ||
    valor === 'Tarde' ||
    valor === 'Noite' ||
    valor === 'Não selecionado'
  ) {
    return valor;
  }
  return 'Não selecionado';
}

function sanitizarTipoUso(valor: unknown): TipoUso {
  if (valor === 'Uso agudo' || valor === 'Uso Agudo') {
    return 'Uso agudo';
  }
  return 'Uso contínuo';
}

function sanitizarHorario(valor: unknown): string {
  if (typeof valor !== 'string') return '';
  const limpo = valor.trim();
  if (/^\d{2}:\d{2}$/.test(limpo)) {
    return limpo;
  }
  return '';
}

function removerPrefixoDataUrl(base64OuDataUrl: string): {
  base64Limpo: string;
  mimeType: string;
} {
  const match = base64OuDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) {
    return {
      mimeType: match[1],
      base64Limpo: match[2],
    };
  }
  return {
    mimeType: 'image/jpeg',
    base64Limpo: base64OuDataUrl,
  };
}

/**
 * Converte uma URI de imagem (ex.: blob: ou file: na Web/Mobile) para Base64 caso o image picker
 * não tenha retornado a string base64 diretamente.
 */
export async function garantirBase64DaImagem(
  uri?: string,
  base64Existente?: string | null
): Promise<string | null> {
  if (base64Existente && base64Existente.trim().length > 0) {
    return base64Existente.trim();
  }
  if (!uri) return null;
  if (uri.startsWith('data:image/')) {
    return uri;
  }
  if (Platform.OS !== 'web') {
    return null;
  }

  try {
    const FileReaderCtor = (globalThis as any).FileReader;
    if (!FileReaderCtor) return null;
    const resposta = await fetch(uri);
    const blob = await resposta.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReaderCtor();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          resolve(null);
        }
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/**
 * RF01:
 * Envia a foto da receita médica em Base64 para a API do Gemini (gemini-2.5-flash)
 * utilizando process.env.EXPO_PUBLIC_GEMINI_API_KEY e responseMimeType: "application/json".
 * Caso a chave não esteja configurada, a imagem seja a demonstrativa sem base64 ou ocorra
 * falha de rede, retorna automaticamente os 4 medicamentos padrão do protótipo no Figma.
 */
export async function extrairMedicamentosDaReceitaPorIA(params: {
  imageBase64?: string | null;
  imageUri?: string;
}): Promise<ResultadoExtracaoReceita> {
  const apiKey =
    typeof process !== 'undefined' && process.env
      ? process.env.EXPO_PUBLIC_GEMINI_API_KEY
      : undefined;

  const base64Resolvido = await garantirBase64DaImagem(
    params.imageUri,
    params.imageBase64
  );

  if (!apiKey || !apiKey.trim() || !base64Resolvido) {
    return {
      medicamentos: MEDICAMENTOS_PADRAO_RECEITA_FIGMA.map((item, idx) => ({
        ...item,
        idTemp: `rec-fallback-${Date.now()}-${idx}`,
      })),
      origem: 'fallback_prototipo',
    };
  }

  const { base64Limpo, mimeType } = removerPrefixoDataUrl(base64Resolvido);

  const promptSistema = `Você é um assistente farmacêutico especializado em leitura de receitas médicas brasileiras (base ANVISA).
Analise a imagem da receita ou caixa de medicamento e extraia TODOS os medicamentos identificados.
Quando a receita indicar intervalo entre doses ou mais de um período, crie itens apropriados.
Retorne ESTRITAMENTE um array JSON válido (ou um objeto com a propriedade "medicamentos" contendo o array), onde cada item segue exatamente esta estrutura compatível com a interface Medicamento:
{
  "nome": "string (ex.: Losartana, Clortalidona, Anlodipino, Espironolactona)",
  "dosagem": "string (ex.: 50 mg, 25 mg, 10 mg)",
  "qtdComprimidosPorDose": number (padrão 1),
  "horario": "string no formato HH:mm (ex.: 08:00, 20:00) ou string vazia se não especificado",
  "periodo": "Manhã" | "Tarde" | "Noite" | "Não selecionado",
  "tipoUso": "Uso contínuo" | "Uso agudo",
  "observacao": "string opcional com a posologia ou instrução (ex.: Tomar de 12/12h)"
}`;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey.trim()
    )}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: promptSistema },
              {
                inlineData: {
                  mimeType,
                  data: base64Limpo,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Status HTTP ${response.status}`);
    }

    const data = await response.json();
    const textoJson: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textoJson) {
      throw new Error('Resposta vazia do modelo Gemini');
    }

    const parsed = JSON.parse(textoJson);
    const listaBruta: unknown[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.medicamentos)
      ? parsed.medicamentos
      : [];

    if (listaBruta.length === 0) {
      throw new Error('Nenhum medicamento retornado no JSON');
    }

    const medicamentosExtraidos: MedicamentoExtraidoReceita[] = listaBruta.map(
      (raw, index) => {
        const item = (raw ?? {}) as Record<string, unknown>;
        const nome =
          typeof item.nome === 'string' && item.nome.trim()
            ? item.nome.trim()
            : `Medicamento ${index + 1}`;
        const dosagem =
          typeof item.dosagem === 'string' && item.dosagem.trim()
            ? item.dosagem.trim()
            : '25 mg';
        const qtdRaw = Number(item.qtdComprimidosPorDose);
        const qtdComprimidosPorDose =
          !Number.isNaN(qtdRaw) && qtdRaw > 0 ? Math.round(qtdRaw) : 1;

        return {
          idTemp: `rec-gemini-${Date.now()}-${index}`,
          nome,
          dosagem,
          qtdComprimidosPorDose,
          horario: sanitizarHorario(item.horario),
          periodo: sanitizarPeriodo(item.periodo),
          tipoUso: sanitizarTipoUso(item.tipoUso),
          observacao:
            typeof item.observacao === 'string' && item.observacao.trim()
              ? item.observacao.trim()
              : undefined,
        };
      }
    );

    return {
      medicamentos: medicamentosExtraidos,
      origem: 'gemini',
    };
  } catch {
    return {
      medicamentos: MEDICAMENTOS_PADRAO_RECEITA_FIGMA.map((item, idx) => ({
        ...item,
        idTemp: `rec-fallback-${Date.now()}-${idx}`,
      })),
      origem: 'fallback_prototipo',
    };
  }
}

/**
 * Converte um item editado na tela ReceitaMultiplosScreen para NovoMedicamentoInput,
 * garantindo horário válido caso o usuário mantenha '--:--' ao salvar em lote.
 */
export function converterExtraidoParaInput(
  item: MedicamentoExtraidoReceita,
  index: number
): NovoMedicamentoInput {
  let horarioFinal = item.horario.trim();
  if (!/^\d{2}:\d{2}$/.test(horarioFinal)) {
    if (item.periodo === 'Manhã') {
      horarioFinal = '08:00';
    } else if (item.periodo === 'Tarde') {
      horarioFinal = '14:00';
    } else if (item.periodo === 'Noite') {
      horarioFinal = '20:00';
    } else {
      const horariosPadrao = ['07:00', '08:00', '20:00', '14:00'];
      horarioFinal = horariosPadrao[index % horariosPadrao.length];
    }
  }

  return {
    nome: item.nome.trim() || `Medicação ${index + 1}`,
    dosagem: item.dosagem.trim() || '25 mg',
    qtdComprimidosPorDose:
      item.qtdComprimidosPorDose > 0 ? item.qtdComprimidosPorDose : 1,
    estoqueAtual: item.estoqueAtual,
    estoqueMinimoAlerta: typeof item.estoqueAtual === 'number' ? 5 : undefined,
    horario: horarioFinal,
    periodo: item.periodo,
    tipoUso: item.tipoUso,
    observacao: item.observacao,
  };
}
