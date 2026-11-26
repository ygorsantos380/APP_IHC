import { Platform } from 'react-native';
import { StatusDose } from '../types/models';

/**
 * Design Tokens extraídos diretamente das variáveis do Figma
 * Frames:
 * - "Home - Lembrete de Medicamentos" (node-id: 7:2)
 * - "Adicionar medicação" (node-id: 52:2)
 * - "Notificação · Única Medicação salva" (node-id: 267:4)
 * - "Pop-up · Adicionar remédio · Home" (node-id: 325:14 / 325:15)
 */

export interface DoseStateTheme {
  cardBackground: string;
  timeBackground: string;
  timePrimaryText: string;
  timePeriodText: string;
  nameText: string;
  nameOpacity: number;
  dosageBackground: string;
  dosageText: string;
  statusText: string;
  checkboxBackground: string;
  checkboxBorder: string;
}

export const colors = {
  action: {
    primaria: '#1b5e20',
    destaque: '#a0f399',
  },
  surface: {
    fundo: '#f0fdf1',
    suave: '#eaf7ec',
    card: '#ffffff',
    controle: '#e4f1e6',
    perigo: '#fee4e2',
    desativada: '#e5e7eb',
  },
  text: {
    principal: '#131e17',
    secundario: '#41493e',
    inverso: '#ffffff',
    desativado: '#4b5563',
  },
  complementar: {
    verde16: '#1e5b23', // Botão Salvar, título de seção e fundo da notificação de sucesso
    verde17: '#c8edca', // Círculo verde-claro do ícone de sucesso da notificação
    verde19: '#47574a', // Placeholder dos campos de formulário
    verde22: '#f0f8f2', // Fundo da tela com modal de exclusão
    verde23: '#1b6d24', // Contador de doses programadas
    verde25: '#0f1d14', // Fundo semitransparente (28% opacidade) do menu pop-up
    verde30: '#d7e2d8', // Borda do botão "Selecionar remédio" no menu pop-up
    verdeProxima: '#217128',
  },
  border: {
    card: '#d9e5dc',
    controle: '#c9dcca',
    seletor: '#708273',
  },
  status: {
    perigo: '#b42318',
    asterisco: '#ff0000',
  },
  alerta: {
    vermelhoPrimario: '#b42318',
    vermelhoEscuro: '#7f1d1d',
    fundoRosado: '#fff7f7',
    badgeRosado: '#fee4e2',
  },
  tabs: {
    activeBackground: '#1b5e20',
    activeForeground: '#ffffff',
    inactiveBackground: '#eaf7ec',
    inactiveForeground: '#131e17',
  },
  doseAppearance: {
    tomada: {
      cardBackground: '#f1f8f0',
      timeBackground: '#e4f1e6',
      timePrimaryText: '#41493e',
      timePeriodText: '#41493e',
      nameText: '#131e17',
      nameOpacity: 0.7,
      dosageBackground: '#e4f1e6',
      dosageText: '#41493e',
      statusText: '#41493e',
      checkboxBackground: '#1b5e20',
      checkboxBorder: '#41493e',
    },
    atrasada: {
      cardBackground: '#fff7f7',
      timeBackground: '#fee4e2',
      timePrimaryText: '#b42318',
      timePeriodText: '#7f1d1d',
      nameText: '#131e17',
      nameOpacity: 1,
      dosageBackground: '#fee4e2',
      dosageText: '#7f1d1d',
      statusText: '#b42318',
      checkboxBackground: '#ffffff',
      checkboxBorder: '#41493e',
    },
    proxima: {
      cardBackground: '#ffffff',
      timeBackground: '#a0f399',
      timePrimaryText: '#217128',
      timePeriodText: '#217128',
      nameText: '#131e17',
      nameOpacity: 1,
      dosageBackground: '#a0f399',
      dosageText: '#217128',
      statusText: '#217128',
      checkboxBackground: '#ffffff',
      checkboxBorder: '#41493e',
    },
    pendente: {
      cardBackground: '#ffffff',
      timeBackground: '#e4f1e6',
      timePrimaryText: '#41493e',
      timePeriodText: '#41493e',
      nameText: '#131e17',
      nameOpacity: 1,
      dosageBackground: '#e4f1e6',
      dosageText: '#41493e',
      statusText: '#41493e',
      checkboxBackground: '#ffffff',
      checkboxBorder: '#41493e',
    },
  } satisfies Record<StatusDose, DoseStateTheme>,
} as const;

const fallbackSans = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'sans-serif',
});

export const typography = {
  fontFamily: {
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semiBold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
    extraBold: 'PlusJakartaSans_800ExtraBold',
    fallback: fallbackSans,
  },
  fontSize: {
    xs: 11,       // fonte-px/11
    sm: 12,       // fonte-px/12
    md: 14,       // fonte-px/14
    body: 15,     // fonte-px/15
    base: 16,     // fonte-px/16
    lg: 17,       // fonte-px/17
    subtitle: 18, // fonte-px/18
    xl: 20,       // fonte-px/20
    xxl: 24,      // fonte-px/24
  },
  lineHeight: {
    tight: 14,    // entrelinha-px/14
    xs: 16,       // entrelinha-px/16
    badge: 16.5,  // entrelinha-px/16-5
    sm: 18,       // entrelinha-px/18
    md: 20,       // entrelinha-px/20
    body: 22,     // entrelinha-px/22
    lg: 24,       // entrelinha-px/24
    xl: 25,       // entrelinha-px/25
    subtitle: 26, // entrelinha-px/26
    input: 28,    // entrelinha-px/28
    xxl: 32,      // entrelinha-px/32
  },
  letterSpacing: {
    greeting: -0.6,
    normal: 0,
    caption: 0.24,
    uppercaseDate: 0.3,
  },
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 6,
  md: 8,
  mdPlus: 10,
  smPlus: 12,
  base: 14,
  lg: 16,
  lgPlus: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  listBottomPadding: 104,
} as const;

export const borders = {
  radius: {
    checkbox: 5,
    timeBlock: 8,
    input: 10,
    card: 12,
    panel: 16,
    modal: 24,
    menuPill: 26,
    fab: 28,
    pill: 9999,
  },
  width: {
    thin: 1,
    error: 1.5,
    checkbox: 2,
  },
} as const;

export const accessibility = {
  minTouchTarget: 48, // WCAG 2.2 & MobileDU (48x48dp)
} as const;

export const shadows = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  menuOption: {
    shadowColor: '#102518',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  notification: {
    shadowColor: '#102d17',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 8,
  },
  modal: {
    shadowColor: '#102518',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 32,
    elevation: 10,
  },
  fab: {
    shadowColor: '#1b5e20',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 10,
    elevation: 6,
  },
  bottomNav: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 12,
  },
} as const;

export const tokens = {
  colors,
  typography,
  spacing,
  borders,
  accessibility,
  shadows,
} as const;
