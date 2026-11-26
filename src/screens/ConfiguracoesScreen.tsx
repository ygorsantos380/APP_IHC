import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Svg, { Circle } from 'react-native-svg';
import {
  EscalaTexto,
  PerfilDaltonismo,
  useSettings,
} from '../context/SettingsContext';
import {
  accessibility,
  borders,
  spacing,
  typography,
} from '../theme/tokens';

type SubTelaConfig =
  | 'principal'
  | 'editar_nome'
  | 'texto'
  | 'cores'
  | 'sons_alertas';

/**
 * Ícones SVG fiéis aos assets de seleção do frame 295:91 ("Intera 2.0 · Ajuste de cores")
 * em src/assets/icons/cores-radio-outer.svg (24x24) e cores-radio-inner.svg (12x12).
 */
const RadioOuterIcon: React.FC<{ color?: string }> = ({
  color = '#1B5E20',
}) => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Circle
      id="Indicador de seleção"
      cx={12}
      cy={12}
      r={11}
      strokeWidth={2}
      stroke={color}
    />
  </Svg>
);

const RadioInnerIcon: React.FC<{ color?: string }> = ({
  color = '#1B5E20',
}) => (
  <Svg width={12} height={12} viewBox="0 0 12 12" fill="none">
    <Circle id="Selecionado" cx={6} cy={6} r={6} fill={color} />
  </Svg>
);

const TECLAS_LINHA_1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
const TECLAS_LINHA_2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
const TECLAS_LINHA_3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];
const TECLAS_LINHA_4 = ['Á', 'É', 'Í', 'Ó', 'Ú', 'Ã', 'Õ', 'Ç'];

const PERFIS_CORES: {
  id: PerfilDaltonismo;
  titulo: string;
  descricao: string;
  amostras: [string, string, string, string];
}[] = [
  {
    id: 'padrao',
    titulo: 'Cores padrão',
    descricao: 'Paleta original do aplicativo',
    amostras: ['#1b5e20', '#a0f399', '#b42318', '#e4f1e6'],
  },
  {
    id: 'protanopia',
    titulo: 'Protanopia',
    descricao: 'Ajuste para vermelho',
    amostras: ['#174a73', '#c4dff3', '#9b4d00', '#f8e4bd'],
  },
  {
    id: 'deuteranopia',
    titulo: 'Deuteranopia',
    descricao: 'Ajuste para verde',
    amostras: ['#234c80', '#cadcf4', '#805400', '#f5e5b8'],
  },
  {
    id: 'tritanopia',
    titulo: 'Tritanopia',
    descricao: 'Ajuste para azul',
    amostras: ['#00635f', '#bce9e5', '#ad295b', '#f5d2df'],
  },
];

const OPCOES_ESCALA_TEXTO: { id: EscalaTexto; rotulo: string }[] = [
  { id: 'padrao', rotulo: 'Padrão' },
  { id: 'grande', rotulo: 'Grande' },
  { id: 'extra', rotulo: 'Extra' },
];

/**
 * Aba Configurações e sub-telas de acessibilidade (RF02, RF06, WCAG 2.2 & MobileDU):
 * - Principal: "Intera 2.0 · Configurações" (node-id: 295:7)
 * - Edição de Nome: "Perfil · Editar nome" (node-id: 312:92)
 * - Ajuste de Texto: "Intera 2.0 · Texto" (node-id: 295:63)
 * - Ajuste de Cores: "Intera 2.0 · Ajuste de cores" (node-id: 295:91)
 * - Sons e Alertas: "Intera 2.0 · Sons e alertas" (node-id: 295:173)
 */
export const ConfiguracoesScreen: React.FC = () => {
  const navigation = useNavigation();
  const {
    nomeUsuario,
    escalaTexto,
    rotuloEscalaTexto,
    altoContraste,
    perfilDaltonismo,
    sonsAlertas,
    modoSimplificado,
    temaVisual,
    escalarFonte,
    setNomeUsuario,
    setEscalaTexto,
    setAltoContraste,
    setPerfilDaltonismo,
    toggleSomLembrete,
    alternarVolumeAlarme,
    toggleVibracao,
    alternarRepeticaoLembrete,
    toggleAssistenteVoz,
  } = useSettings();

  const [subTela, setSubTela] = useState<SubTelaConfig>('principal');
  const [nomeEmEdicao, setNomeEmEdicao] = useState<string>(nomeUsuario);

  const abrirEdicaoNome = () => {
    setNomeEmEdicao(nomeUsuario);
    setSubTela('editar_nome');
  };

  const handleDigitarTeclaVirtual = (letra: string) => {
    setNomeEmEdicao((atual) => {
      if (atual.length === 0 || atual.endsWith(' ')) {
        return atual + letra.toUpperCase();
      }
      return atual + letra.toLowerCase();
    });
  };

  const handleSalvarNome = () => {
    setNomeUsuario(nomeEmEdicao.trim() || 'Carlos');
    setSubTela('principal');
  };

  // ============================================================================
  // SUB-TELA 1: Perfil · Editar nome (node-id: 312:92)
  // ============================================================================
  if (subTela === 'editar_nome') {
    return (
      <View
        style={[
          styles.screenContainer,
          { backgroundColor: temaVisual.fundo },
        ]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Cabeçalho · Editar nome (node-id: 312:102) */}
          <View style={styles.headerSection}>
            <Pressable
              onPress={() => setSubTela('principal')}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Voltar para Configurações"
              accessibilityState={{ disabled: false }}
            >
              <Text
                style={[styles.backText, { color: temaVisual.primaria }]}
              >{`‹  Voltar`}</Text>
            </Pressable>

            <Text
              style={[
                styles.screenTitle,
                {
                  color: temaVisual.textoTitulo,
                  fontSize: escalarFonte(26),
                },
              ]}
              accessibilityRole="header"
            >
              Editar nome
            </Text>
            <Text
              style={[
                styles.screenSubtitle,
                {
                  color: temaVisual.textoSecundario,
                  fontSize: escalarFonte(16),
                },
              ]}
            >
              Como você gostaria de ser chamado?
            </Text>
          </View>

          {/* Card Formulário · Nome (node-id: 312:94) */}
          <View
            style={[
              styles.editNameCard,
              { backgroundColor: temaVisual.card },
            ]}
          >
            <Text
              style={[
                styles.editNameLabel,
                {
                  color: temaVisual.textoPrincipal,
                  fontSize: escalarFonte(16),
                },
              ]}
            >
              Nome
            </Text>

            <TextInput
              value={nomeEmEdicao}
              onChangeText={setNomeEmEdicao}
              placeholder="Digite seu nome"
              placeholderTextColor={temaVisual.textoSecundario}
              style={[
                styles.editNameInput,
                {
                  backgroundColor: temaVisual.controle,
                  borderColor: temaVisual.bordaControle,
                  color: temaVisual.textoPrincipal,
                  fontSize: escalarFonte(18),
                },
              ]}
              accessibilityLabel="Campo de edição de nome do usuário"
            />

            <View style={styles.editNameInstructionBlock}>
              <Text
                style={[
                  styles.editNameInstructionText,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(14),
                  },
                ]}
              >
                Use o teclado abaixo para mudar o nome.
              </Text>
              <Text
                style={[
                  styles.editNameInstructionText,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(14),
                  },
                ]}
              >
                Para recomeçar, toque em Limpar.
              </Text>
            </View>

            <View style={styles.clearButtonRow}>
              <Pressable
                onPress={() => setNomeEmEdicao('')}
                style={[
                  styles.clearNameButton,
                  { backgroundColor: temaVisual.controle },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Limpar nome"
                accessibilityHint="Apaga o texto atual para digitar um novo nome"
                accessibilityState={{ disabled: false }}
              >
                <Text
                  style={[
                    styles.clearNameButtonText,
                    {
                      color: temaVisual.primaria,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  Limpar
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Teclado · Nome (node-id: 312:95) */}
          <View style={styles.virtualKeyboardSection}>
            <Text
              style={[
                styles.keyboardHeading,
                {
                  color: temaVisual.textoSecundario,
                  fontSize: escalarFonte(14),
                },
              ]}
            >
              Toque nas letras para escrever
            </Text>

            {[
              TECLAS_LINHA_1,
              TECLAS_LINHA_2,
              TECLAS_LINHA_3,
              TECLAS_LINHA_4,
            ].map((linha, rowIndex) => (
              <View key={`kb-row-${rowIndex}`} style={styles.keyboardRow}>
                {linha.map((tecla) => (
                  <Pressable
                    key={tecla}
                    onPress={() => handleDigitarTeclaVirtual(tecla)}
                    style={[
                      styles.keyboardKey,
                      { backgroundColor: temaVisual.controle },
                    ]}
                    accessibilityRole="keyboardkey"
                    accessibilityLabel={`Letra ${tecla}`}
                    accessibilityState={{ disabled: false }}
                  >
                    <Text
                      style={[
                        styles.keyboardKeyText,
                        { color: temaVisual.textoPrincipal },
                      ]}
                    >
                      {tecla}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ))}

            <View style={styles.spaceKeyRow}>
              <Pressable
                onPress={() =>
                  setNomeEmEdicao((atual) =>
                    atual.endsWith(' ') || atual.length === 0
                      ? atual
                      : `${atual} `
                  )
                }
                style={[
                  styles.spaceKeyButton,
                  { backgroundColor: temaVisual.controle },
                ]}
                accessibilityRole="keyboardkey"
                accessibilityLabel="Espaço"
                accessibilityState={{ disabled: false }}
              >
                <Text
                  style={[
                    styles.spaceKeyText,
                    { color: temaVisual.primaria },
                  ]}
                >
                  Espaço
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Ações · Salvar nome (node-id: 312:96 / 312:124) */}
          <Pressable
            onPress={handleSalvarNome}
            style={[
              styles.saveNameButton,
              { backgroundColor: temaVisual.primaria },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Salvar nome"
            accessibilityHint="Salva o novo nome e atualiza a saudação na tela inicial"
            accessibilityState={{ disabled: false }}
          >
            <Text
              style={[
                styles.saveNameButtonText,
                { fontSize: escalarFonte(17) },
              ]}
            >
              Salvar nome
            </Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  // ============================================================================
  // SUB-TELA 2: Ajuste de Texto ("Intera 2.0 · Texto", node-id: 295:63)
  // ============================================================================
  if (subTela === 'texto') {
    return (
      <View
        style={[
          styles.screenContainer,
          { backgroundColor: temaVisual.fundo },
        ]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Cabeçalho · Texto (node-id: 295:77) */}
          <View style={styles.headerSection}>
            <Pressable
              onPress={() => setSubTela('principal')}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Voltar para Configurações"
              accessibilityState={{ disabled: false }}
            >
              <Text
                style={[styles.backText, { color: temaVisual.primaria }]}
              >{`‹  Voltar`}</Text>
            </Pressable>

            <Text
              style={[
                styles.screenTitle,
                {
                  color: temaVisual.textoTitulo,
                  fontSize: escalarFonte(26),
                },
              ]}
              accessibilityRole="header"
            >
              Texto
            </Text>
            <Text
              style={[
                styles.screenSubtitle,
                {
                  color: temaVisual.textoSecundario,
                  fontSize: escalarFonte(16),
                },
              ]}
            >
              Ajuste a leitura sem perder informações.
            </Text>
          </View>

          {/* Resumo + Prévia das preferências (node-id: 295:82) */}
          <View style={styles.cardsStack}>
            <View
              style={[
                styles.preferenceCard,
                { backgroundColor: temaVisual.card },
              ]}
            >
              <View style={styles.preferenceInfoColumn}>
                <Text
                  style={[
                    styles.preferenceTitle,
                    {
                      color: temaVisual.textoTitulo,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  Tamanho do texto
                </Text>
                <Text
                  style={[
                    styles.preferenceSubtitle,
                    {
                      color: temaVisual.textoSecundario,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  Padrão • Grande • Extra
                </Text>
              </View>
              <View
                style={[
                  styles.controlBadge,
                  { backgroundColor: temaVisual.controle },
                ]}
              >
                <Text
                  style={[
                    styles.controlBadgeText,
                    {
                      color: temaVisual.primaria,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  {rotuloEscalaTexto}
                </Text>
              </View>
            </View>

            {/* Prévia das preferências (node-id: 295:89) */}
            <View
              style={[
                styles.textPreviewCard,
                { backgroundColor: temaVisual.controle },
              ]}
              accessible={true}
              accessibilityRole="text"
              accessibilityLabel={`Prévia do tamanho ${rotuloEscalaTexto}: Uso contínuo, 1 comprimido. Próxima dose às 08:00.`}
            >
              <Text
                style={[
                  styles.textPreviewLine,
                  {
                    color: temaVisual.textoTitulo,
                    fontSize: escalarFonte(20),
                  },
                ]}
              >
                Uso contínuo • 1 comprimido
              </Text>
              <Text
                style={[
                  styles.textPreviewLine,
                  {
                    color: temaVisual.textoTitulo,
                    fontSize: escalarFonte(20),
                  },
                ]}
              >
                Próxima dose às 08:00
              </Text>
            </View>
          </View>

          {/* Escolha o tamanho (node-id: 312:268..312:284) */}
          <View
            style={styles.textChoicesSection}
            accessibilityRole="radiogroup"
            accessibilityLabel="Escolha o tamanho do texto"
          >
            <Text
              style={[
                styles.sectionHeading,
                {
                  color: temaVisual.textoPrincipal,
                  fontSize: escalarFonte(16),
                },
              ]}
            >
              Escolha o tamanho
            </Text>

            {OPCOES_ESCALA_TEXTO.map((opcao) => {
              const selecionado = escalaTexto === opcao.id;
              return (
                <Pressable
                  key={opcao.id}
                  onPress={() => setEscalaTexto(opcao.id)}
                  style={[
                    styles.textSizeOptionCard,
                    { backgroundColor: temaVisual.card },
                  ]}
                  accessibilityRole="radio"
                  accessibilityLabel={`Tamanho de texto ${opcao.rotulo}`}
                  accessibilityState={{
                    selected: selecionado,
                    checked: selecionado,
                  }}
                >
                  <Text
                    style={[
                      styles.textSizeOptionLabel,
                      {
                        color: temaVisual.textoPrincipal,
                        fontSize: escalarFonte(16),
                      },
                    ]}
                  >
                    {opcao.rotulo}
                  </Text>

                  {selecionado ? (
                    <View
                      style={[
                        styles.selectedTagBadge,
                        { backgroundColor: temaVisual.destaque },
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectedTagText,
                          { color: temaVisual.primaria },
                        ]}
                      >
                        Selecionado
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}

            <Text
              style={[
                styles.footerNoteText,
                {
                  color: temaVisual.textoSecundario,
                  fontSize: escalarFonte(16),
                },
              ]}
            >
              A escolha vale para todas as telas.
            </Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ============================================================================
  // SUB-TELA 3: Ajuste de Cores ("Intera 2.0 · Ajuste de cores", node-id: 295:91)
  // ============================================================================
  if (subTela === 'cores') {
    return (
      <View
        style={[
          styles.screenContainer,
          { backgroundColor: temaVisual.fundo },
        ]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Cabeçalho · Ajuste de cores (node-id: 295:105) */}
          <View style={styles.headerSection}>
            <Pressable
              onPress={() => setSubTela('principal')}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Voltar para Configurações"
              accessibilityState={{ disabled: false }}
            >
              <Text
                style={[styles.backText, { color: temaVisual.primaria }]}
              >{`‹  Voltar`}</Text>
            </Pressable>

            <Text
              style={[
                styles.screenTitle,
                {
                  color: temaVisual.textoTitulo,
                  fontSize: escalarFonte(26),
                },
              ]}
              accessibilityRole="header"
            >
              Configurações de Cores
            </Text>
            <Text
              style={[
                styles.screenSubtitle,
                {
                  color: temaVisual.textoSecundario,
                  fontSize: escalarFonte(16),
                },
              ]}
            >
              Escolha as cores de todo o aplicativo.
            </Text>
          </View>

          {/* Card Alto contraste (node-id: 295:111) */}
          <Pressable
            onPress={() => setAltoContraste(!altoContraste)}
            style={[
              styles.preferenceCard,
              { backgroundColor: temaVisual.card },
            ]}
            accessibilityRole="switch"
            accessibilityLabel="Alto contraste, realçar textos e controles"
            accessibilityState={{ checked: altoContraste }}
          >
            <View style={styles.preferenceInfoColumn}>
              <Text
                style={[
                  styles.preferenceTitle,
                  {
                    color: temaVisual.textoTitulo,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Alto contraste
              </Text>
              <Text
                style={[
                  styles.preferenceSubtitle,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Realçar textos e controles
              </Text>
            </View>

            <View
              style={[
                styles.controlBadge,
                {
                  backgroundColor: altoContraste
                    ? temaVisual.destaque
                    : temaVisual.controle,
                },
              ]}
            >
              <Text
                style={[
                  styles.controlBadgeText,
                  {
                    color: temaVisual.primaria,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                {altoContraste ? 'Ativado' : 'Desativado'}
              </Text>
            </View>
          </Pressable>

          {/* Seção Daltonismo (node-id: 300:17..300:62) */}
          <View
            style={styles.daltonismoSection}
            accessibilityRole="radiogroup"
            accessibilityLabel="Perfis de cores para daltonismo"
          >
            <Text
              style={[
                styles.sectionHeading,
                {
                  color: temaVisual.textoTitulo,
                  fontSize: escalarFonte(16),
                },
              ]}
            >
              Daltonismo
            </Text>

            {PERFIS_CORES.map((perfil) => {
              const selecionado = perfilDaltonismo === perfil.id;
              return (
                <Pressable
                  key={perfil.id}
                  onPress={() => setPerfilDaltonismo(perfil.id)}
                  style={[
                    styles.paletteCard,
                    { backgroundColor: temaVisual.card },
                  ]}
                  accessibilityRole="radio"
                  accessibilityLabel={`${perfil.titulo}: ${perfil.descricao}`}
                  accessibilityState={{
                    selected: selecionado,
                    checked: selecionado,
                  }}
                >
                  {/* Prévia da paleta 60x44 com 4 faixas de 15px */}
                  <View style={styles.paletteSwatchesBox}>
                    {perfil.amostras.map((corHex, idx) => (
                      <View
                        key={`${perfil.id}-swatch-${idx}`}
                        style={[
                          styles.paletteStripe,
                          { backgroundColor: corHex },
                        ]}
                      />
                    ))}
                  </View>

                  <View style={styles.paletteTextColumn}>
                    <Text
                      style={[
                        styles.paletteTitle,
                        {
                          color: temaVisual.textoTitulo,
                          fontSize: escalarFonte(16),
                        },
                      ]}
                    >
                      {perfil.titulo}
                    </Text>
                    <Text
                      style={[
                        styles.paletteDescription,
                        {
                          color: temaVisual.textoSecundario,
                          fontSize: escalarFonte(14),
                        },
                      ]}
                    >
                      {perfil.descricao}
                    </Text>
                  </View>

                  <View style={styles.paletteRadioWrapper}>
                    <RadioOuterIcon color={temaVisual.primaria} />
                    {selecionado ? (
                      <View style={styles.paletteRadioInnerOverlay}>
                        <RadioInnerIcon color={temaVisual.primaria} />
                      </View>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}

            <View style={styles.colorsFooterBlock}>
              <Text
                style={[
                  styles.colorsFooterText,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(14),
                  },
                ]}
              >
                A seleção é aplicada a todas as telas.
              </Text>
              <Text
                style={[
                  styles.colorsFooterText,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(14),
                  },
                ]}
              >
                O alto contraste pode ser usado com qualquer perfil.
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ============================================================================
  // SUB-TELA 4: Sons e Alertas ("Intera 2.0 · Sons e alertas", node-id: 295:173)
  // ============================================================================
  if (subTela === 'sons_alertas') {
    return (
      <View
        style={[
          styles.screenContainer,
          { backgroundColor: temaVisual.fundo },
        ]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Cabeçalho · Sons e alertas (node-id: 295:187) */}
          <View style={styles.headerSection}>
            <Pressable
              onPress={() => setSubTela('principal')}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Voltar para Configurações"
              accessibilityState={{ disabled: false }}
            >
              <Text
                style={[styles.backText, { color: temaVisual.primaria }]}
              >{`‹  Voltar`}</Text>
            </Pressable>

            <Text
              style={[
                styles.screenTitle,
                {
                  color: temaVisual.textoTitulo,
                  fontSize: escalarFonte(26),
                },
              ]}
              accessibilityRole="header"
            >
              Sons e alertas
            </Text>
            <Text
              style={[
                styles.screenSubtitle,
                {
                  color: temaVisual.textoSecundario,
                  fontSize: escalarFonte(16),
                },
              ]}
            >
              Escolha como receber os lembretes.
            </Text>
          </View>

          {/* Preferências · Sons e alertas (node-id: 295:192) */}
          <View style={styles.cardsStack}>
            {/* 1. Som do alarme (node-id: 295:193) */}
            <Pressable
              onPress={toggleSomLembrete}
              style={[
                styles.preferenceCard,
                { backgroundColor: temaVisual.card },
              ]}
              accessibilityRole="switch"
              accessibilityLabel="Som do alarme, alarme com controles de pausa"
              accessibilityState={{ checked: sonsAlertas.som }}
            >
              <View style={styles.preferenceInfoColumn}>
                <Text
                  style={[
                    styles.preferenceTitle,
                    {
                      color: temaVisual.textoTitulo,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  Som do alarme
                </Text>
                <Text
                  style={[
                    styles.preferenceSubtitle,
                    {
                      color: temaVisual.textoSecundario,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  Alarme com controles de pausa
                </Text>
              </View>

              <View
                style={[
                  styles.controlBadge,
                  {
                    backgroundColor: sonsAlertas.som
                      ? temaVisual.destaque
                      : temaVisual.controle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.controlBadgeText,
                    {
                      color: temaVisual.primaria,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  {sonsAlertas.som ? 'Ativado' : 'Desativado'}
                </Text>
              </View>
            </Pressable>

            {/* 2. Volume do alarme (node-id: 295:199) */}
            <Pressable
              onPress={alternarVolumeAlarme}
              style={[
                styles.preferenceCard,
                { backgroundColor: temaVisual.card },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Volume do alarme: ${sonsAlertas.volume}%. Não altera os demais sons`}
              accessibilityHint="Toque para alternar o nível de volume do alarme"
              accessibilityState={{ disabled: false }}
            >
              <View style={styles.preferenceInfoColumn}>
                <Text
                  style={[
                    styles.preferenceTitle,
                    {
                      color: temaVisual.textoTitulo,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  Volume do alarme
                </Text>
                <Text
                  style={[
                    styles.preferenceSubtitle,
                    {
                      color: temaVisual.textoSecundario,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  Não altera os demais sons
                </Text>
              </View>

              <View
                style={[
                  styles.controlBadge,
                  { backgroundColor: temaVisual.controle },
                ]}
              >
                <Text
                  style={[
                    styles.controlBadgeText,
                    {
                      color: temaVisual.primaria,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  {sonsAlertas.volume}%
                </Text>
              </View>
            </Pressable>

            {/* 3. Vibração (node-id: 295:205) */}
            <Pressable
              onPress={toggleVibracao}
              style={[
                styles.preferenceCard,
                { backgroundColor: temaVisual.card },
              ]}
              accessibilityRole="switch"
              accessibilityLabel="Vibração, sentir lembretes e confirmações"
              accessibilityState={{ checked: sonsAlertas.vibracao }}
            >
              <View style={styles.preferenceInfoColumn}>
                <Text
                  style={[
                    styles.preferenceTitle,
                    {
                      color: temaVisual.textoTitulo,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  Vibração
                </Text>
                <Text
                  style={[
                    styles.preferenceSubtitle,
                    {
                      color: temaVisual.textoSecundario,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  Sentir lembretes e confirmações
                </Text>
              </View>

              <View
                style={[
                  styles.controlBadge,
                  {
                    backgroundColor: sonsAlertas.vibracao
                      ? temaVisual.destaque
                      : temaVisual.controle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.controlBadgeText,
                    {
                      color: temaVisual.primaria,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  {sonsAlertas.vibracao ? 'Ativado' : 'Desativado'}
                </Text>
              </View>
            </Pressable>

            {/* 4. Adiar lembrete (node-id: 295:211) */}
            <Pressable
              onPress={alternarRepeticaoLembrete}
              style={[
                styles.preferenceCard,
                { backgroundColor: temaVisual.card },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Adiar lembrete, intervalo de adiamento: ${sonsAlertas.repeticaoMinutos} minutos`}
              accessibilityHint="Toque para alterar o intervalo de repetição do lembrete"
              accessibilityState={{ disabled: false }}
            >
              <View style={styles.preferenceInfoColumn}>
                <Text
                  style={[
                    styles.preferenceTitle,
                    {
                      color: temaVisual.textoTitulo,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  Adiar lembrete
                </Text>
                <Text
                  style={[
                    styles.preferenceSubtitle,
                    {
                      color: temaVisual.textoSecundario,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  Intervalo de adiamento
                </Text>
              </View>

              <View
                style={[
                  styles.controlBadge,
                  { backgroundColor: temaVisual.controle },
                ]}
              >
                <Text
                  style={[
                    styles.controlBadgeText,
                    {
                      color: temaVisual.primaria,
                      fontSize: escalarFonte(16),
                    },
                  ]}
                >
                  {sonsAlertas.repeticaoMinutos} min
                </Text>
              </View>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ============================================================================
  // TELA PRINCIPAL: "Intera 2.0 · Configurações" (node-id: 295:7)
  // ============================================================================
  return (
    <View
      style={[styles.screenContainer, { backgroundColor: temaVisual.fundo }]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho · Configurações (node-id: 295:21) */}
        <View style={styles.headerSection}>
          <Pressable
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              }
            }}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            accessibilityState={{ disabled: false }}
          >
            <Text
              style={[styles.backText, { color: temaVisual.primaria }]}
            >{`‹  Voltar`}</Text>
          </Pressable>

          <Text
            style={[
              styles.screenTitle,
              {
                color: temaVisual.textoTitulo,
                fontSize: escalarFonte(26),
              },
            ]}
            accessibilityRole="header"
          >
            Configurações
          </Text>
          <Text
            style={[
              styles.screenSubtitle,
              {
                color: temaVisual.textoSecundario,
                fontSize: escalarFonte(16),
              },
            ]}
          >
            Ajuste a leitura e os lembretes.
          </Text>
        </View>

        {/* Preferências · Configurações (node-id: 295:26) */}
        <View style={styles.cardsStack}>
          {/* 1. Perfil · Nome (node-id: 295:27) */}
          <Pressable
            onPress={abrirEdicaoNome}
            style={[
              styles.preferenceCard,
              { backgroundColor: temaVisual.card },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Perfil, Nome atual: ${nomeUsuario}. Toque para editar nome`}
            accessibilityState={{ disabled: false }}
          >
            <View style={styles.preferenceInfoColumn}>
              <Text
                style={[
                  styles.preferenceTitle,
                  {
                    color: temaVisual.textoTitulo,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Perfil
              </Text>
              <Text
                style={[
                  styles.preferenceSubtitle,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Nome
              </Text>
            </View>

            <View
              style={[
                styles.controlBadge,
                { backgroundColor: temaVisual.controle },
              ]}
            >
              <Text
                style={[
                  styles.controlBadgeText,
                  {
                    color: temaVisual.primaria,
                    fontSize: escalarFonte(16),
                  },
                ]}
                numberOfLines={1}
              >
                {nomeUsuario}
              </Text>
            </View>
          </Pressable>

          {/* 2. Tamanho do texto (node-id: 295:33) */}
          <Pressable
            onPress={() => setSubTela('texto')}
            style={[
              styles.preferenceCard,
              { backgroundColor: temaVisual.card },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Tamanho do texto: ${rotuloEscalaTexto}. Opções Padrão, Grande ou Extra`}
            accessibilityState={{ disabled: false }}
          >
            <View style={styles.preferenceInfoColumn}>
              <Text
                style={[
                  styles.preferenceTitle,
                  {
                    color: temaVisual.textoTitulo,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Tamanho do texto
              </Text>
              <Text
                style={[
                  styles.preferenceSubtitle,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Padrão • Grande • Extra
              </Text>
            </View>

            <View
              style={[
                styles.controlBadge,
                { backgroundColor: temaVisual.controle },
              ]}
            >
              <Text
                style={[
                  styles.controlBadgeText,
                  {
                    color: temaVisual.primaria,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                {rotuloEscalaTexto}
              </Text>
            </View>
          </Pressable>

          {/* 3. Configurações cores (node-id: 295:39) */}
          <Pressable
            onPress={() => setSubTela('cores')}
            style={[
              styles.preferenceCard,
              { backgroundColor: temaVisual.card },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Configurações de cores, contraste e daltonismo. Ajustar"
            accessibilityState={{ disabled: false }}
          >
            <View style={styles.preferenceInfoColumn}>
              <Text
                style={[
                  styles.preferenceTitle,
                  {
                    color: temaVisual.textoTitulo,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Configurações cores
              </Text>
              <Text
                style={[
                  styles.preferenceSubtitle,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Contraste e daltonismo
              </Text>
            </View>

            <View
              style={[
                styles.controlBadge,
                { backgroundColor: temaVisual.controle },
              ]}
            >
              <Text
                style={[
                  styles.controlBadgeText,
                  {
                    color: temaVisual.primaria,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Ajustar ›
              </Text>
            </View>
          </Pressable>

          {/* 4. Som do lembrete (node-id: 295:45) */}
          <View
            style={[
              styles.preferenceCard,
              { backgroundColor: temaVisual.card },
            ]}
          >
            <Pressable
              onPress={() => setSubTela('sons_alertas')}
              style={styles.preferenceInfoPressable}
              accessibilityRole="button"
              accessibilityLabel="Abrir configurações detalhadas de Sons e alertas"
              accessibilityState={{ disabled: false }}
            >
              <Text
                style={[
                  styles.preferenceTitle,
                  {
                    color: temaVisual.textoTitulo,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Som do lembrete
              </Text>
              <Text
                style={[
                  styles.preferenceSubtitle,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Som para os lembretes
              </Text>
            </Pressable>

            <Pressable
              onPress={toggleSomLembrete}
              style={[
                styles.controlBadge,
                {
                  backgroundColor: sonsAlertas.som
                    ? temaVisual.destaque
                    : temaVisual.controle,
                },
              ]}
              accessibilityRole="switch"
              accessibilityLabel="Som do lembrete"
              accessibilityState={{ checked: sonsAlertas.som }}
            >
              <Text
                style={[
                  styles.controlBadgeText,
                  {
                    color: temaVisual.primaria,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                {sonsAlertas.som ? 'Ativado' : 'Desativado'}
              </Text>
            </Pressable>
          </View>

          {/* 5. Vibração (node-id: 295:51) */}
          <View
            style={[
              styles.preferenceCard,
              { backgroundColor: temaVisual.card },
            ]}
          >
            <Pressable
              onPress={() => setSubTela('sons_alertas')}
              style={styles.preferenceInfoPressable}
              accessibilityRole="button"
              accessibilityLabel="Vibração nos lembretes. Toque para abrir Sons e alertas"
              accessibilityState={{ disabled: false }}
            >
              <Text
                style={[
                  styles.preferenceTitle,
                  {
                    color: temaVisual.textoTitulo,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Vibração
              </Text>
              <Text
                style={[
                  styles.preferenceSubtitle,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Vibrar nos lembretes
              </Text>
            </Pressable>

            <Pressable
              onPress={toggleVibracao}
              style={[
                styles.controlBadge,
                {
                  backgroundColor: sonsAlertas.vibracao
                    ? temaVisual.destaque
                    : temaVisual.controle,
                },
              ]}
              accessibilityRole="switch"
              accessibilityLabel="Vibração nos lembretes"
              accessibilityState={{ checked: sonsAlertas.vibracao }}
            >
              <Text
                style={[
                  styles.controlBadgeText,
                  {
                    color: temaVisual.primaria,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                {sonsAlertas.vibracao ? 'Ativado' : 'Desativado'}
              </Text>
            </Pressable>
          </View>

          {/* 6. Assistente de voz / Leitura por voz ativa (node-id: 300:9 - RF06) */}
          <Pressable
            onPress={toggleAssistenteVoz}
            style={[
              styles.preferenceCard,
              { backgroundColor: temaVisual.card },
            ]}
            accessibilityRole="switch"
            accessibilityLabel="Assistente de voz, orientações e leitura por voz"
            accessibilityState={{
              checked: modoSimplificado.leituraPorVozAtiva,
            }}
          >
            <View style={styles.preferenceInfoColumn}>
              <Text
                style={[
                  styles.preferenceTitle,
                  {
                    color: temaVisual.textoTitulo,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Assistente de voz
              </Text>
              <Text
                style={[
                  styles.preferenceSubtitle,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Orientações por voz
              </Text>
            </View>

            <View
              style={[
                styles.controlBadge,
                {
                  backgroundColor: modoSimplificado.leituraPorVozAtiva
                    ? temaVisual.destaque
                    : temaVisual.controle,
                },
              ]}
            >
              <Text
                style={[
                  styles.controlBadgeText,
                  {
                    color: temaVisual.primaria,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                {modoSimplificado.leituraPorVozAtiva ? 'Ativado' : 'Desativado'}
              </Text>
            </View>
          </Pressable>

          {/* 10. Ajuda e privacidade / Sons e alertas (node-id: 295:57) */}
          <Pressable
            onPress={() => setSubTela('sons_alertas')}
            style={[
              styles.preferenceCard,
              { backgroundColor: temaVisual.card },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Ajuda e privacidade, suporte e termos de uso. Abrir"
            accessibilityState={{ disabled: false }}
          >
            <View style={styles.preferenceInfoColumn}>
              <Text
                style={[
                  styles.preferenceTitle,
                  {
                    color: temaVisual.textoTitulo,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Ajuda e privacidade
              </Text>
              <Text
                style={[
                  styles.preferenceSubtitle,
                  {
                    color: temaVisual.textoSecundario,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Suporte e termos de uso
              </Text>
            </View>

            <View
              style={[
                styles.controlBadge,
                { backgroundColor: temaVisual.controle },
              ]}
            >
              <Text
                style={[
                  styles.controlBadgeText,
                  {
                    color: temaVisual.primaria,
                    fontSize: escalarFonte(16),
                  },
                ]}
              >
                Abrir
              </Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 24,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.listBottomPadding,
  },
  headerSection: {
    width: '100%',
    gap: spacing.md,
    marginBottom: 24,
  },
  backButton: {
    minHeight: accessibility.minTouchTarget,
    minWidth: accessibility.minTouchTarget,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  backText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.base,
    lineHeight: 23,
  },
  screenTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: 26,
    lineHeight: 37,
  },
  screenSubtitle: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.lg,
  },
  cardsStack: {
    width: '100%',
    gap: spacing.lg,
  },
  preferenceCard: {
    width: '100%',
    minHeight: 96,
    borderRadius: borders.radius.card,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.smPlus,
  },
  preferenceInfoColumn: {
    flex: 1,
    gap: spacing.md,
  },
  preferenceInfoPressable: {
    flex: 1,
    minHeight: accessibility.minTouchTarget,
    justifyContent: 'center',
    gap: spacing.md,
  },
  preferenceTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    lineHeight: typography.lineHeight.lg,
  },
  preferenceSubtitle: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    lineHeight: typography.lineHeight.lg,
  },
  controlBadge: {
    width: 112,
    minHeight: 52,
    borderRadius: borders.radius.input,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlBadgeText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    lineHeight: typography.lineHeight.lg,
    textAlign: 'center',
  },
  // Sub-tela Editar Nome (312:92)
  editNameCard: {
    width: '100%',
    borderRadius: borders.radius.card,
    padding: spacing.lg,
    gap: spacing.sm,
    marginBottom: 32,
  },
  editNameLabel: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
  },
  editNameInput: {
    width: '100%',
    minHeight: accessibility.minTouchTarget,
    borderWidth: borders.width.thin,
    borderRadius: 4,
    paddingHorizontal: spacing.md,
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
  },
  editNameInstructionBlock: {
    marginTop: spacing.md,
    gap: 2,
  },
  editNameInstructionText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
  },
  clearButtonRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.xs,
  },
  clearNameButton: {
    width: 96,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.timeBlock,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearNameButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    textAlign: 'center',
  },
  virtualKeyboardSection: {
    width: '100%',
    gap: spacing.sm,
    marginBottom: 28,
  },
  keyboardHeading: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  keyboardRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    width: '100%',
  },
  keyboardKey: {
    flex: 1,
    minWidth: 32,
    minHeight: accessibility.minTouchTarget,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyboardKeyText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.subtitle,
  },
  spaceKeyRow: {
    width: '100%',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  spaceKeyButton: {
    width: 220,
    height: accessibility.minTouchTarget,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.timeBlock,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spaceKeyText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.md,
  },
  saveNameButton: {
    width: '100%',
    height: 56,
    minHeight: accessibility.minTouchTarget,
    borderRadius: borders.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveNameButtonText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    color: '#ffffff',
  },
  // Sub-tela Texto (295:63)
  textPreviewCard: {
    width: '100%',
    borderRadius: borders.radius.card,
    padding: spacing.lg,
    gap: 4,
  },
  textPreviewLine: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    lineHeight: 28,
  },
  textChoicesSection: {
    width: '100%',
    marginTop: 28,
    gap: spacing.smPlus,
  },
  sectionHeading: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  textSizeOptionCard: {
    width: '100%',
    minHeight: 64,
    borderRadius: borders.radius.card,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textSizeOptionLabel: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
  },
  selectedTagBadge: {
    minWidth: 102,
    height: 36,
    borderRadius: borders.radius.timeBlock,
    paddingHorizontal: spacing.smPlus,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedTagText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    fontSize: typography.fontSize.sm,
  },
  footerNoteText: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    marginTop: spacing.md,
  },
  // Sub-tela Ajuste de Cores (295:91)
  daltonismoSection: {
    width: '100%',
    marginTop: 24,
    gap: spacing.smPlus,
  },
  paletteCard: {
    width: '100%',
    minHeight: 88,
    borderRadius: borders.radius.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.smPlus,
  },
  paletteSwatchesBox: {
    width: 60,
    height: 44,
    borderRadius: borders.radius.timeBlock,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  paletteStripe: {
    width: 15,
    height: 44,
  },
  paletteTextColumn: {
    flex: 1,
    gap: 4,
  },
  paletteTitle: {
    fontFamily: typography.fontFamily.semiBold,
    fontWeight: '600',
    lineHeight: 23,
  },
  paletteDescription: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    lineHeight: 20,
  },
  paletteRadioWrapper: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paletteRadioInnerOverlay: {
    position: 'absolute',
    width: 12,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorsFooterBlock: {
    marginTop: spacing.sm,
    gap: 2,
  },
  colorsFooterText: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    lineHeight: 24,
  },
});
