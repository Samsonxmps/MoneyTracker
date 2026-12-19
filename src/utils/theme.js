/**
 * Centralized MyMoney Fintech Light Theme Tokens.
 * Shared across JS components, Recharts, and the PDF-exportable Report Preview
 * (which requires explicit hex values for html2canvas compatibility).
 */
export const THEME = {
  bg: '#F4F6F8',
  surface: '#FFFFFF',
  surfaceTinted: '#F8FAFC',
  headerBg: '#F9FAFC',
  accent: '#6355B5',
  accentHover: '#5346A0',
  accentSoft: '#EFEBFD',
  text: '#253141',
  textMuted: '#64748B',
  border: '#E2E8F0',
  inputBorder: '#CBD5E1',

  cards: {
    expenses: {
      bg: '#FFF5F6',
      iconBg: '#FFE4E8',
      text: '#BE123C',
      border: '#FECDD3',
      decor: '#FDA4AF',
    },
    income: {
      bg: '#F0FDF7',
      iconBg: '#D1FAE5',
      text: '#047857',
      border: '#A7F3D0',
      decor: '#6EE7B7',
    },
    savings: {
      bg: '#F6F3FF',
      iconBg: '#EAE4FC',
      text: '#6355B5',
      border: '#DDD6FE',
      decor: '#C4B5FD',
    },
    balance: {
      bg: '#F0FDFA',
      iconBg: '#CCFBF1',
      text: '#0F766E',
      border: '#99F6E4',
      decor: '#5EEAD4',
    },
  },
};
