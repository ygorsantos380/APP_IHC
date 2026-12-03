import { colors } from './tokens';
import type { TemaVisualDinamico } from '../context/SettingsContext';

type ColorField =
  | 'backgroundColor'
  | 'borderBottomColor'
  | 'borderColor'
  | 'borderLeftColor'
  | 'borderRightColor'
  | 'borderTopColor'
  | 'color'
  | 'fill'
  | 'outlineColor'
  | 'placeholderTextColor'
  | 'selectionColor'
  | 'shadowColor'
  | 'stroke'
  | 'textDecorationColor'
  | 'tintColor';

function normalizarCor(cor: string): string {
  return cor.trim().toLowerCase();
}

function criarMapaTema(tema: TemaVisualDinamico): Record<string, string> {
  const entradas: [string, string][] = [
    [colors.action.primaria, tema.primaria],
    [colors.action.destaque, tema.destaque],
    [colors.surface.fundo, tema.fundo],
    [colors.surface.suave, tema.suave],
    [colors.surface.card, tema.card],
    [colors.surface.controle, tema.controle],
    [colors.surface.perigo, tema.perigoFundo],
    [colors.surface.desativada, tema.controle],
    [colors.text.principal, tema.textoPrincipal],
    [colors.text.secundario, tema.textoSecundario],
    [colors.text.inverso, tema.textoInverso],
    [colors.text.desativado, tema.textoDesativado],
    [colors.complementar.verde16, tema.primaria],
    [colors.complementar.verde17, tema.destaque],
    [colors.complementar.verde19, tema.textoSecundario],
    [colors.complementar.verde22, tema.suave],
    [colors.complementar.verde23, tema.primaria],
    [colors.complementar.verde30, tema.bordaControle],
    [colors.complementar.verdeProxima, tema.primaria],
    [colors.border.card, tema.bordaCard],
    [colors.border.controle, tema.bordaControle],
    [colors.border.seletor, tema.bordaSeletor],
    [colors.status.perigo, tema.perigo],
    [colors.status.asterisco, tema.perigo],
    [colors.alerta.vermelhoPrimario, tema.perigo],
    [colors.alerta.vermelhoEscuro, tema.perigo],
    [colors.alerta.fundoRosado, tema.perigoFundo],
    [colors.alerta.badgeRosado, tema.perigoFundo],
    ['#f1f8f0', tema.suave],
    ['#fff7f7', tema.perigoFundo],
    ['#7f1d1d', tema.perigo],
    ['#217128', tema.primaria],
    ['#ff0000', tema.perigo],
    ['#0f1d14', tema.textoTitulo],
    ['#1e3329', tema.primaria],
    ['#1e5b23', tema.primaria],
    ['#166534', tema.primaria],
    ['#a8beac', tema.bordaControle],
    ['#d1ded1', tema.bordaCard],
    ['#8b9a8e', tema.bordaControle],
    ['#f5f8f5', tema.textoInverso],
    ['#a5aea6', tema.textoInverso],
    ['#0f2537', tema.textoTitulo],
    ['#122640', tema.textoTitulo],
    ['#082927', tema.textoTitulo],
    ['#102518', tema.primaria],
    ['#102d17', tema.primaria],
  ];

  const mapa: Record<string, string> = {};
  for (const [origem, destino] of entradas) {
    mapa[normalizarCor(origem)] = destino;
  }
  return mapa;
}

const mapasTema = new WeakMap<TemaVisualDinamico, Record<string, string>>();

export function resolverCorTema(
  valor: unknown,
  campo: ColorField,
  tema: TemaVisualDinamico
): unknown {
  if (typeof valor !== 'string') return valor;

  let mapa = mapasTema.get(tema);
  if (!mapa) {
    mapa = criarMapaTema(tema);
    mapasTema.set(tema, mapa);
  }
  const normalizada = normalizarCor(valor);
  if (normalizada === '#000000') {
    if (campo === 'backgroundColor') return '#000000';
    if (campo.startsWith('border')) return tema.bordaControle;
    return tema.textoPrincipal;
  }
  if (campo === 'backgroundColor' && normalizada === '#ffffff') {
    return tema.card;
  }
  if (
    (campo === 'color' || campo === 'fill' || campo === 'stroke') &&
    normalizada === '#ffffff'
  ) {
    return tema.textoInverso;
  }
  if (campo.startsWith('border') && normalizada === '#ffffff') {
    return tema.bordaControle;
  }
  return mapa[normalizada] ?? valor;
}
