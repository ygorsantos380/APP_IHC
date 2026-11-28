import 'react-native-gesture-handler';
import React from 'react';
import {
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { SettingsProvider } from './src/context/SettingsContext';
import { MedicationsProvider } from './src/context/MedicationsContext';
import { AppNavigator } from './src/navigation/AppNavigator';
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

export default function App() {
  useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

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
              <NavigationContainer>
                <StatusBar
                  style="dark"
                  backgroundColor={colors.surface.fundo}
                />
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
