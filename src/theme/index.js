import { createTheme } from '@mui/material/styles';

// Colors
const starGreen = '#036955';
const starYellow = '#acd307';
const starGreenDark = '#025546';
const starGreenLight = '#e0f2f1';

// Create a theme instance
const createAppTheme = (darkMode = false) => {
  return createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: starGreen,
        light: '#4db6ac',
        dark: starGreenDark,
        contrastText: '#fff',
      },
      secondary: {
        main: starYellow,
        light: '#e8f5e9',
        dark: '#689f38',
        contrastText: '#000',
      },
      star: {
        yellow: starYellow,
        green: starGreen,
        greenDark: starGreenDark,
        greenLight: starGreenLight,
      },
      background: {
        default: darkMode ? '#0f172a' : '#f5f7fa',
        paper: darkMode ? '#1e293b' : '#ffffff',
      },
      text: {
        primary: darkMode ? '#f8fafc' : '#0f172a',
        secondary: darkMode ? '#e2e8f0' : '#475569',
        disabled: darkMode ? '#94a3b8' : '#94a3b8',
      },
      divider: darkMode ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)',
    },
    typography: {
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      h1: {
        fontSize: '2rem',
        fontWeight: 600,
        lineHeight: 1.2,
      },
      h2: {
        fontSize: '1.75rem',
        fontWeight: 600,
        lineHeight: 1.2,
      },
      h3: {
        fontSize: '1.5rem',
        fontWeight: 600,
        lineHeight: 1.3,
      },
      h4: {
        fontSize: '1.25rem',
        fontWeight: 600,
        lineHeight: 1.3,
      },
      button: {
        textTransform: 'none',
        fontWeight: 500,
      },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: '8px 16px',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
            },
          },
          containedPrimary: {
            backgroundColor: starGreen,
            '&:hover': {
              backgroundColor: starGreenDark,
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            borderRadius: 12,
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          },
          elevation1: {
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          },
        },
      },
      MuiTable: {
        styleOverrides: {
          root: {
            borderCollapse: 'separate',
            borderSpacing: '0 8px',
            '& .MuiTableHead-root': {
              backgroundColor: darkMode ? '#1e293b' : '#f1f5f9',
            },
            '& .MuiTableRow-root': {
              '&:nth-of-type(odd)': {
                backgroundColor: darkMode ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
              },
              '&:hover': {
                backgroundColor: darkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
              },
            },
          },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            '& th': {
              fontWeight: 600,
              color: starGreen,
              backgroundColor: '#f5f7fa',
              border: 'none',
            },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            '&.MuiTableRow-hover:hover': {
              backgroundColor: 'rgba(3, 105, 85, 0.04)',
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: darkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
            padding: '16px',
          },
          head: {
            color: darkMode ? '#e2e8f0' : '#334155',
            fontWeight: 600,
            backgroundColor: darkMode ? '#1e293b' : '#f1f5f9',
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 16,
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            backgroundColor: starGreen,
            color: '#fff',
            '& .MuiTypography-root': {
              fontSize: '1.25rem',
              fontWeight: 600,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            backgroundColor: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
            color: darkMode ? '#e2e8f0' : '#1e293b',
            '&.MuiChip-colorPrimary': {
              backgroundColor: darkMode ? 'rgba(3, 105, 85, 0.2)' : 'rgba(3, 105, 85, 0.1)',
              color: darkMode ? '#5eead4' : '#036955',
              '&:hover': {
                backgroundColor: darkMode ? 'rgba(3, 105, 85, 0.3)' : 'rgba(3, 105, 85, 0.15)',
              },
            },
            '&.MuiChip-colorSecondary': {
              backgroundColor: darkMode ? 'rgba(172, 211, 7, 0.2)' : 'rgba(172, 211, 7, 0.1)',
              color: darkMode ? '#ecfccb' : '#4d7c0f',
              '&:hover': {
                backgroundColor: darkMode ? 'rgba(172, 211, 7, 0.3)' : 'rgba(172, 211, 7, 0.15)',
              },
            },
          },
        },
      },
    },
  });
};

export const lightTheme = createAppTheme(false);
export const darkTheme = createAppTheme(true);

export default createAppTheme;
