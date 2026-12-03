import React from 'react';
import { Pressable, StyleSheet, Text, View } from '../theme/themedComponents';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList, RootTabParamList } from '../types/models';
import { HomeScreen } from '../screens/HomeScreen';
import { RemediosScreen } from '../screens/RemediosScreen';
import { HistoricoScreen } from '../screens/HistoricoScreen';
import { ConfiguracoesScreen } from '../screens/ConfiguracoesScreen';
import { AdicionarMedicamentoScreen } from '../screens/AdicionarMedicamentoScreen';
import { EditarMedicamentoScreen } from '../screens/EditarMedicamentoScreen';
import { AlarmeScreen } from '../screens/AlarmeScreen';
import { SaibaMaisEscanearScreen } from '../screens/SaibaMaisEscanearScreen';
import { EscanearMedicacaoScreen } from '../screens/EscanearMedicacaoScreen';
import { RevisaoReceitaScreen } from '../screens/RevisaoReceitaScreen';
import { ReceitaMultiplosScreen } from '../screens/ReceitaMultiplosScreen';
import { MedicamentoExtraidoReceita } from '../services/receiptAiService';
import {
  NavConfiguracoesIcon,
  NavHistoricoIcon,
  NavInicioIcon,
  NavRemediosIcon,
} from '../components/icons/FigmaIcons';
import {
  accessibility,
  colors,
  shadows,
  spacing,
  typography,
} from '../theme/tokens';

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<
  RootStackParamList & {
    Alarme:
      | {
          medicamentoId?: string;
          registroId?: string;
          modoVozInicial?: boolean;
        }
      | undefined;
    SaibaMaisEscanear: { origem?: 'menu' | 'camera' } | undefined;
    EscanearMedicacao: undefined;
    RevisaoReceita:
      | {
          imageUri?: string;
          imageBase64?: string | null;
        }
      | undefined;
    ReceitaMultiplos:
      | {
          medicamentosExtraidos?: MedicamentoExtraidoReceita[];
          origemExtracao?: 'gemini' | 'fallback_prototipo';
        }
      | undefined;
  }
>();

const TAB_CONFIG: Record<
  keyof RootTabParamList,
  {
    label: string;
    renderIcon: (color: string) => React.ReactNode;
  }
> = {
  Inicio: {
    label: 'Início',
    renderIcon: (color) => <NavInicioIcon color={color} />,
  },
  Remedios: {
    label: 'Remédios',
    renderIcon: (color) => <NavRemediosIcon color={color} />,
  },
  Historico: {
    label: 'Histórico',
    renderIcon: (color) => <NavHistoricoIcon color={color} />,
  },
  Configuracoes: {
    label: 'Configurações',
    renderIcon: (color) => <NavConfiguracoesIcon color={color} />,
  },
};

/**
 * Barra de navegação inferior fiel ao componente "Nav" do Figma (node-id: 7:181).
 * Garante área mínima de toque >= 48x48dp e atributos completos de acessibilidade.
 */
const CustomBottomTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  return (
    <View
      style={styles.navBar}
      accessibilityRole="tablist"
      accessibilityLabel="Navegação principal inferior"
    >
      <View style={styles.navContainer}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const tabKey = route.name as keyof RootTabParamList;
          const config = TAB_CONFIG[tabKey];
          const tintColor = isFocused
            ? colors.action.destaque
            : colors.surface.suave;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.navItem}
              accessibilityRole="tab"
              accessibilityLabel={
                options.tabBarAccessibilityLabel ?? `Aba ${config.label}`
              }
              accessibilityState={{ selected: isFocused }}
            >
              <View style={styles.iconContainer}>
                {config.renderIcon(tintColor)}
              </View>
              <Text style={[styles.navLabel, { color: tintColor }]}>
                {config.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      initialRouteName="Inicio"
      detachInactiveScreens={false}
      tabBar={(props) => <CustomBottomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
        options={{
          title: 'Início',
          tabBarAccessibilityLabel: 'Início, lembretes de medicamentos do dia',
        }}
      />
      <Tab.Screen
        name="Remedios"
        component={RemediosScreen}
        options={{
          title: 'Remédios',
          tabBarAccessibilityLabel: 'Remédios, lista de medicações e estoque',
        }}
      />
      <Tab.Screen
        name="Historico"
        component={HistoricoScreen}
        options={{
          title: 'Histórico',
          tabBarAccessibilityLabel: 'Histórico de doses tomadas e pendentes',
        }}
      />
      <Tab.Screen
        name="Configuracoes"
        component={ConfiguracoesScreen}
        options={{
          title: 'Configurações',
          tabBarAccessibilityLabel: 'Configurações de acessibilidade e alertas',
        }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen
        name="AdicionarMedicamento"
        component={AdicionarMedicamentoScreen}
      />
      <Stack.Screen
        name="EditarMedicamento"
        component={EditarMedicamentoScreen}
      />
      <Stack.Screen
        name="Alarme"
        component={AlarmeScreen}
        options={{
          presentation: 'fullScreenModal',
        }}
      />
      <Stack.Screen
        name="EscanearMedicacao"
        component={EscanearMedicacaoScreen}
      />
      <Stack.Screen
        name="SaibaMaisEscanear"
        component={SaibaMaisEscanearScreen}
      />
      <Stack.Screen
        name="RevisaoReceita"
        component={RevisaoReceitaScreen}
      />
      <Stack.Screen
        name="ReceitaMultiplos"
        component={ReceitaMultiplosScreen}
      />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  navBar: {
    backgroundColor: colors.action.primaria,
    width: '100%',
    ...shadows.bottomNav,
  },
  navContainer: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    width: '100%',
  },
  navItem: {
    minWidth: 64,
    minHeight: accessibility.minTouchTarget,
    paddingVertical: 3,
    paddingHorizontal: spacing.xs,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconContainer: {
    minHeight: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontFamily: typography.fontFamily.medium,
    fontWeight: '500',
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.xs,
    letterSpacing: typography.letterSpacing.caption,
  },
});
