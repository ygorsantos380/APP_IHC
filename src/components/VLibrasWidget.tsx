import { useEffect } from 'react';
import { Platform } from 'react-native';

const VLibrasWidget: React.FC = () => {
  useEffect(() => {
    if (
      Platform.OS !== 'web' ||
      typeof document === 'undefined' ||
      document.querySelector('script[data-vlibras-widget]')
    ) {
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    script.async = true;
    script.dataset.vlibrasWidget = 'true';
    script.onerror = () => {
      console.error('Não foi possível carregar o widget do VLibras.');
      script.remove();
    };

    document.body.appendChild(script);
  }, []);

  return null;
};

export default VLibrasWidget;
