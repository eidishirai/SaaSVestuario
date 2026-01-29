export interface ThemeConfig {
  id: string;
  name: string;
  description: string;
  fonts: {
    display: string;
    body: string;
  };
  styles: {
    borderRadius: string;
    borderWidth: string;
    cardStyle: 'minimalist' | 'bordered' | 'elevated';
    headerBlur: string;
  };
  colors: {
    background: string;
    text: string;
    subtle: string;
    accent: string;
  };
}

export const themes: Record<string, ThemeConfig> = {
  editorial: {
    id: 'editorial',
    name: 'AURA Editorial',
    description: 'Estética de revista de luxo com alto contraste e bordas afiadas.',
    fonts: {
      display: '"Playfair Display", serif',
      body: '"Inter", sans-serif',
    },
    styles: {
      borderRadius: '0px',
      borderWidth: '1px',
      cardStyle: 'minimalist',
      headerBlur: '20px',
    },
    colors: {
      background: '#FFFFFF',
      text: '#000000',
      subtle: '#94a3b8',
      accent: '#10b981',
    },
  },
  modern: {
    id: 'modern',
    name: 'MODA Contemporânea',
    description: 'Design limpo, arredondado e acolhedor para marcas premium modernas.',
    fonts: {
      display: '"Manrope", sans-serif',
      body: '"Manrope", sans-serif',
    },
    styles: {
      borderRadius: '12px',
      borderWidth: '1px',
      cardStyle: 'bordered',
      headerBlur: '12px',
    },
    colors: {
      background: '#F6F6F8',
      text: '#0E121B',
      subtle: '#4D6699',
      accent: '#1553D1',
    },
  },
};
