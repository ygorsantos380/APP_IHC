import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY_SETTINGS = '@app_ihc:settings_preferencias_v1';

export type EscalaTexto = 'padrao' | 'grande' | 'extra';
export type PerfilDaltonismo =
  | 'padrao'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia';
export type ModoCor =
  | 'padrao'
  | 'alto_contraste'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia';

export interface SonsAlertasPrefs {
  som: boolean;
  volume: number; // Ex.: 60 (%)
  vibracao: boolean;
  repeticaoMinutos: number; // Ex.: 10 (min)
}

export interface SettingsState {
  nomeUsuario: string;
  escalaTexto: EscalaTexto;
  modoCor: ModoCor;
  altoContraste: boolean;
  perfilDaltonismo: PerfilDaltonismo;
  sonsAlertas: SonsAlertasPrefs;
}

export interface TemaVisualDinamico {
  primaria: string;
  destaque: string;
  perigo: string;
  perigoFundo: string;
  controle: string;
  fundo: string;
  suave: string;
  card: string;
  textoTitulo: string;
  textoPrincipal: string;
  textoSecundario: string;
  textoInverso: string;
  textoDesativado: string;
  bordaControle: string;
  bordaCard: string;
  bordaSeletor: string;
  fatorEscalaTexto: number;
}

const DEFAULT_SETTINGS: SettingsState = {
  nomeUsuario: 'Carlos',
  escalaTexto: 'grande', // No Figma 295:7 e 295:63 "Grande" aparece selecionado como padrão visual
  modoCor: 'padrao',
  altoContraste: false,
  perfilDaltonismo: 'padrao',
  sonsAlertas: {
    som: true,
    volume: 60,
    vibracao: true,
    repeticaoMinutos: 10,
  },
};

const PALETAS_DALTONISMO: Record<
  PerfilDaltonismo,
  Omit<TemaVisualDinamico, 'fatorEscalaTexto'>
> = {
  padrao: {
    primaria: '#1b5e20',
    destaque: '#a0f399',
    perigo: '#b42318',
    perigoFundo: '#fee4e2',
    controle: '#e4f1e6',
    fundo: '#f0fdf1',
    suave: '#eaf7ec',
    card: '#ffffff',
    textoTitulo: '#132017',
    textoPrincipal: '#131e17',
    textoSecundario: '#41493e',
    textoInverso: '#ffffff',
    textoDesativado: '#4b5563',
    bordaControle: '#c9dcca',
    bordaCard: '#d9e5dc',
    bordaSeletor: '#708273',
  },
  protanopia: {
    primaria: '#174a73',
    destaque: '#c4dff3',
    perigo: '#9b4d00',
    perigoFundo: '#f8e4bd',
    controle: '#e3eff8',
    fundo: '#f4f9fd',
    suave: '#e3eff8',
    card: '#ffffff',
    textoTitulo: '#0f2537',
    textoPrincipal: '#0f2537',
    textoSecundario: '#334e68',
    textoInverso: '#ffffff',
    textoDesativado: '#4b5563',
    bordaControle: '#b6d2e8',
    bordaCard: '#d0e0ec',
    bordaSeletor: '#55758e',
  },
  deuteranopia: {
    primaria: '#234c80',
    destaque: '#cadcf4',
    perigo: '#805400',
    perigoFundo: '#f5e5b8',
    controle: '#e6eef9',
    fundo: '#f5f8fd',
    suave: '#e6eef9',
    card: '#ffffff',
    textoTitulo: '#122640',
    textoPrincipal: '#122640',
    textoSecundario: '#3b4d66',
    textoInverso: '#ffffff',
    textoDesativado: '#4b5563',
    bordaControle: '#bdd0ea',
    bordaCard: '#d4dfef',
    bordaSeletor: '#5e7694',
  },
  tritanopia: {
    primaria: '#00635f',
    destaque: '#bce9e5',
    perigo: '#ad295b',
    perigoFundo: '#f5d2df',
    controle: '#e0f4f2',
    fundo: '#f2fbfa',
    suave: '#e0f4f2',
    card: '#ffffff',
    textoTitulo: '#082927',
    textoPrincipal: '#082927',
    textoSecundario: '#2d524f',
    textoInverso: '#ffffff',
    textoDesativado: '#4b5563',
    bordaControle: '#a9dcd8',
    bordaCard: '#cfe7e5',
    bordaSeletor: '#4e8985',
  },
};

export function calcularTemaVisual(state: SettingsState): TemaVisualDinamico {
  const base = PALETAS_DALTONISMO[state.perfilDaltonismo] ?? PALETAS_DALTONISMO.padrao;
  const fatorBase =
    state.escalaTexto === 'extra'
      ? 1.18
      : state.escalaTexto === 'grande'
      ? 1.08
      : 1.0;
  const fatorEscalaTexto = fatorBase;

  if (!state.altoContraste && state.modoCor !== 'alto_contraste') {
    return {
      ...base,
      fatorEscalaTexto,
    };
  }

  return {
    ...base,
    primaria: '#000000',
    destaque: '#ffeb3b',
    perigo: '#b00020',
    perigoFundo: '#fff0f0',
    controle: '#ffffff',
    fundo: '#ffffff',
    suave: '#f2f2f2',
    card: '#ffffff',
    textoTitulo: '#000000',
    textoPrincipal: '#000000',
    textoSecundario: '#111827',
    textoInverso: '#ffffff',
    textoDesativado: '#333333',
    bordaControle: '#000000',
    bordaCard: '#000000',
    bordaSeletor: '#000000',
    fatorEscalaTexto,
  };
}

export function obterRotuloEscalaTexto(escala: EscalaTexto): string {
  switch (escala) {
    case 'padrao':
      return 'Padrão';
    case 'grande':
      return 'Grande';
    case 'extra':
      return 'Extra';
  }
}

/**
 * Store reativo compartilhado + persistência em AsyncStorage.
 * Garante sincronização imediata entre ConfiguracoesScreen e HomeScreen mesmo sem alterar App.tsx.
 */
let sharedState: SettingsState = DEFAULT_SETTINGS;
let storageInitialized = false;
const listeners = new Set<(next: SettingsState) => void>();

function notifyListeners(next: SettingsState) {
  sharedState = next;
  for (const listener of listeners) {
    try {
      listener(next);
    } catch {
      // Isola falha de listener individual
    }
  }
  try {
    AsyncStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(next)).catch(
      () => {
        // Falha silenciosa em armazenamento offline
      }
    );
  } catch {
    // Fallback silencioso
  }
}

async function initSharedSettingsFromStorage() {
  if (storageInitialized) return;
  storageInitialized = true;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY_SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SettingsState>;
      sharedState = {
        ...DEFAULT_SETTINGS,
        ...(typeof parsed.nomeUsuario === 'string'
          ? { nomeUsuario: parsed.nomeUsuario }
          : {}),
        ...(parsed.escalaTexto === 'padrao' ||
        parsed.escalaTexto === 'grande' ||
        parsed.escalaTexto === 'extra'
          ? { escalaTexto: parsed.escalaTexto }
          : {}),
        ...(typeof parsed.altoContraste === 'boolean'
          ? { altoContraste: parsed.altoContraste }
          : {}),
        ...(parsed.perfilDaltonismo === 'padrao' ||
        parsed.perfilDaltonismo === 'protanopia' ||
        parsed.perfilDaltonismo === 'deuteranopia' ||
        parsed.perfilDaltonismo === 'tritanopia'
          ? { perfilDaltonismo: parsed.perfilDaltonismo }
          : {}),
        sonsAlertas: {
          ...DEFAULT_SETTINGS.sonsAlertas,
          ...(parsed.sonsAlertas ?? {}),
        },
      };
      for (const listener of listeners) {
        try {
          listener(sharedState);
        } catch {
          // Ignora falha de listener
        }
      }
    }
  } catch {
    // Mantém DEFAULT_SETTINGS em caso de erro
  }
}

export interface SettingsContextData extends SettingsState {
  temaVisual: TemaVisualDinamico;
  rotuloEscalaTexto: string;
  escalarFonte: (tamanhoPx: number) => number;
  setNomeUsuario: (novoNome: string) => void;
  setEscalaTexto: (escala: EscalaTexto) => void;
  setModoCor: (modo: ModoCor) => void;
  setAltoContraste: (ativo: boolean) => void;
  setPerfilDaltonismo: (perfil: PerfilDaltonismo) => void;
  toggleSomLembrete: () => void;
  alternarVolumeAlarme: () => void;
  toggleVibracao: () => void;
  alternarRepeticaoLembrete: () => void;
}

const SettingsContext = createContext<SettingsContextData | undefined>(
  undefined
);
const ThemeContext = createContext<TemaVisualDinamico>(
  calcularTemaVisual(DEFAULT_SETTINGS)
);

function useSharedSettingsController(): SettingsContextData {
  const [state, setState] = useState<SettingsState>(sharedState);

  useEffect(() => {
    const listener = (next: SettingsState) => setState(next);
    listeners.add(listener);
    initSharedSettingsFromStorage();
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const setNomeUsuario = useCallback((novoNome: string) => {
    const limpo = novoNome.trim() || 'Carlos';
    notifyListeners({
      ...sharedState,
      nomeUsuario: limpo,
    });
  }, []);

  const setEscalaTexto = useCallback((escala: EscalaTexto) => {
    notifyListeners({
      ...sharedState,
      escalaTexto: escala,
    });
  }, []);

  const setAltoContraste = useCallback((ativo: boolean) => {
    const novoModo: ModoCor = ativo
      ? 'alto_contraste'
      : sharedState.perfilDaltonismo;
    notifyListeners({
      ...sharedState,
      altoContraste: ativo,
      modoCor: novoModo,
    });
  }, []);

  const setPerfilDaltonismo = useCallback((perfil: PerfilDaltonismo) => {
    const novoModo: ModoCor = sharedState.altoContraste
      ? 'alto_contraste'
      : perfil;
    notifyListeners({
      ...sharedState,
      perfilDaltonismo: perfil,
      modoCor: novoModo,
    });
  }, []);

  const setModoCor = useCallback((modo: ModoCor) => {
    if (modo === 'alto_contraste') {
      notifyListeners({
        ...sharedState,
        modoCor: 'alto_contraste',
        altoContraste: true,
      });
    } else {
      notifyListeners({
        ...sharedState,
        modoCor: modo,
        perfilDaltonismo: modo,
      });
    }
  }, []);

  const toggleSomLembrete = useCallback(() => {
    notifyListeners({
      ...sharedState,
      sonsAlertas: {
        ...sharedState.sonsAlertas,
        som: !sharedState.sonsAlertas.som,
      },
    });
  }, []);

  const alternarVolumeAlarme = useCallback(() => {
    const opcoes = [40, 60, 80, 100];
    const idxAtual = opcoes.indexOf(sharedState.sonsAlertas.volume);
    const proximoVolume = opcoes[(idxAtual + 1) % opcoes.length];
    notifyListeners({
      ...sharedState,
      sonsAlertas: {
        ...sharedState.sonsAlertas,
        volume: proximoVolume,
      },
    });
  }, []);

  const toggleVibracao = useCallback(() => {
    notifyListeners({
      ...sharedState,
      sonsAlertas: {
        ...sharedState.sonsAlertas,
        vibracao: !sharedState.sonsAlertas.vibracao,
      },
    });
  }, []);

  const alternarRepeticaoLembrete = useCallback(() => {
    const opcoes = [5, 10, 15, 30];
    const idxAtual = opcoes.indexOf(sharedState.sonsAlertas.repeticaoMinutos);
    const proximoIntervalo = opcoes[(idxAtual + 1) % opcoes.length];
    notifyListeners({
      ...sharedState,
      sonsAlertas: {
        ...sharedState.sonsAlertas,
        repeticaoMinutos: proximoIntervalo,
      },
    });
  }, []);

  const temaVisual = useMemo(() => calcularTemaVisual(state), [state]);
  const rotuloEscalaTexto = useMemo(
    () => obterRotuloEscalaTexto(state.escalaTexto),
    [state.escalaTexto]
  );

  const escalarFonte = useCallback(
    (tamanhoPx: number) => Math.round(tamanhoPx * temaVisual.fatorEscalaTexto),
    [temaVisual.fatorEscalaTexto]
  );

  return useMemo(
    () => ({
      ...state,
      temaVisual,
      rotuloEscalaTexto,
      escalarFonte,
      setNomeUsuario,
      setEscalaTexto,
      setModoCor,
      setAltoContraste,
      setPerfilDaltonismo,
      toggleSomLembrete,
      alternarVolumeAlarme,
      toggleVibracao,
      alternarRepeticaoLembrete,
    }),
    [
      state,
      temaVisual,
      rotuloEscalaTexto,
      escalarFonte,
      setNomeUsuario,
      setEscalaTexto,
      setModoCor,
      setAltoContraste,
      setPerfilDaltonismo,
      toggleSomLembrete,
      alternarVolumeAlarme,
      toggleVibracao,
      alternarRepeticaoLembrete,
    ]
  );
}

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const controller = useSharedSettingsController();
  return (
    <SettingsContext.Provider value={controller}>
      <ThemeContext.Provider value={controller.temaVisual}>
        {children}
      </ThemeContext.Provider>
    </SettingsContext.Provider>
  );
};

export function useThemeVisual(): TemaVisualDinamico {
  return useContext(ThemeContext);
}

export function useSettings(): SettingsContextData {
  const context = useContext(SettingsContext);
  const fallbackController = useSharedSettingsController();
  return context ?? fallbackController;
}
