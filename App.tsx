import 'react-native-gesture-handler';
import React, { useCallback, useEffect, useRef } from 'react';
import {
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from './src/theme/themedComponents';
import { StatusBar } from 'expo-status-bar';
import {
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  SettingsProvider,
  useSettings,
} from './src/context/SettingsContext';
import { MedicationsProvider } from './src/context/MedicationsContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { RootStackParamList } from './src/types/models';
import VLibrasWidget from './src/components/VLibrasWidget';
import {
  accessibility,
  borders,
  colors,
  spacing,
} from './src/theme/tokens';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  errorStack?: string;
}

/**
 * ErrorBoundary Global para evitar tela branca silenciosa no Android caso ocorra
 * qualquer exceção de renderização pós-montagem.
 */
export class GlobalErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      errorStack: undefined,
    };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const err = error instanceof Error ? error : new Error(String(error));
    return {
      hasError: true,
      errorMessage: err.message || 'Erro inesperado na renderização.',
      errorStack: err.stack,
    };
  }

  componentDidCatch(error: unknown, errorInfo: React.ErrorInfo): void {
    // Mantém registro diagnóstico sem interromper a UI de recuperação
    console.warn('GlobalErrorBoundary capturou um erro:', error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState({
      hasError: false,
      errorMessage: '',
      errorStack: undefined,
    });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <ScrollView
            contentContainerStyle={styles.errorContent}
            showsVerticalScrollIndicator={false}
          >
            <Text
              style={styles.errorTitle}
              accessibilityRole="header"
            >
              Ocorreu um problema ao carregar a tela
            </Text>
            <Text style={styles.errorSubtitle}>
              O aplicativo encontrou um erro inesperado, mas seus dados estão
              seguros.
            </Text>

            <View
              style={styles.errorMessageBox}
              accessible={true}
              accessibilityRole="alert"
            >
              <Text style={styles.errorMessageLabel}>Detalhes do erro:</Text>
              <Text style={styles.errorMessageText}>
                {this.state.errorMessage}
              </Text>
            </View>

            <Pressable
              onPress={this.handleRetry}
              style={styles.retryButton}
              accessibilityRole="button"
              accessibilityLabel="Tentar novamente"
              accessibilityHint="Recarrega a tela inicial do aplicativo"
            >
              <Text style={styles.retryButtonText}>Tentar novamente</Text>
            </Pressable>
          </ScrollView>
        </View>
      );
    }

    return this.props.children;
  }
}

const ThemedStatusBar: React.FC = () => {
  const { temaVisual } = useSettings();
  return <StatusBar style="dark" backgroundColor={temaVisual.fundo} />;
};

export default function App() {
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const pendingAlarmId = useRef<string | null>(null);
  const ultimoAlarmeAberto = useRef<{ id: string; timestamp: number } | null>(
    null
  );

  const abrirTelaAlarme = useCallback(
    (medicamentoId: string) => {
      const ultimo = ultimoAlarmeAberto.current;
      if (
        ultimo?.id === medicamentoId &&
        Date.now() - ultimo.timestamp < 1500
      ) {
        return;
      }

      ultimoAlarmeAberto.current = {
        id: medicamentoId,
        timestamp: Date.now(),
      };
      if (!navigationRef.isReady()) {
        pendingAlarmId.current = medicamentoId;
        return;
      }
      navigationRef.navigate('Alarme', { medicamentoId });
    },
    [navigationRef]
  );

  useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    const abrirPeloEvento = (evento: any) => {
      const medicamentoId = evento?.detail?.medicamentoId;
      if (typeof medicamentoId === 'string') {
        abrirTelaAlarme(medicamentoId);
      }
    };

    if (Platform.OS === 'web') {
      const win = (globalThis as any).window;
      if (!win) return;
      win.addEventListener('ihc:medication-alarm', abrirPeloEvento);
      return () =>
        win.removeEventListener('ihc:medication-alarm', abrirPeloEvento);
    }

    let Notifications: any;
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      Notifications = require('expo-notifications');
    } catch (error) {
      console.error('Não foi possível iniciar os eventos de notificação:', error);
      return;
    }

    const abrirPelaNotificacao = (notificacao: any) => {
      const dados = notificacao?.request?.content?.data;
      if (typeof dados?.medicamentoId === 'string') {
        abrirTelaAlarme(dados.medicamentoId);
      }
    };
    const respostaListener =
      Notifications.addNotificationResponseReceivedListener(
        (resposta: any) => {
          abrirPelaNotificacao(resposta.notification);
          Notifications.clearLastNotificationResponseAsync?.().catch(
            (error: unknown) =>
              console.error('Não foi possível limpar a resposta da notificação:', error)
          );
        }
      );
    const recebidaListener = Notifications.addNotificationReceivedListener(
      abrirPelaNotificacao
    );

    Notifications.getLastNotificationResponseAsync?.()
      .then((resposta: any) => {
        if (!resposta) return;
        abrirPelaNotificacao(resposta.notification);
        Notifications.clearLastNotificationResponseAsync?.().catch(
          (error: unknown) =>
            console.error('Não foi possível limpar a notificação inicial:', error)
        );
      })
      .catch((error: unknown) =>
        console.error('Não foi possível recuperar a notificação inicial:', error)
      );

    return () => {
      respostaListener?.remove();
      recebidaListener?.remove();
    };
  }, [abrirTelaAlarme]);

  const handleNavigationReady = () => {
    const medicamentoId = pendingAlarmId.current;
    if (medicamentoId) {
      pendingAlarmId.current = null;
      abrirTelaAlarme(medicamentoId);
    }
  };

  return (
    <GlobalErrorBoundary>
      <SafeAreaProvider>
        <SettingsProvider>
          <MedicationsProvider>
            <View
              style={
                Platform.OS === 'web'
                  ? styles.webAppContainer
                  : styles.appContainer
              }
            >
              <NavigationContainer
                ref={navigationRef}
                onReady={handleNavigationReady}
              >
                <VLibrasWidget />
                <ThemedStatusBar />
                <AppNavigator />
              </NavigationContainer>
            </View>
          </MedicationsProvider>
        </SettingsProvider>
      </SafeAreaProvider>
    </GlobalErrorBoundary>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
  },
  webAppContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: colors.surface.fundo,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  errorContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text.principal,
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: 16,
    color: colors.text.secundario,
    textAlign: 'center',
    lineHeight: 24,
  },
  errorMessageBox: {
    width: '100%',
    backgroundColor: colors.surface.perigo,
    borderRadius: borders.radius.card,
    borderWidth: 1,
    borderColor: colors.status.perigo,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  errorMessageLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.alerta.vermelhoEscuro,
  },
  errorMessageText: {
    fontSize: 14,
    color: colors.status.perigo,
    lineHeight: 20,
  },
  retryButton: {
    width: '100%',
    minHeight: accessibility.minTouchTarget,
    height: 56,
    backgroundColor: colors.action.primaria,
    borderRadius: borders.radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.surface.card,
  },
});
