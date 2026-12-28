import { createTheme } from '@mui/material/styles';

const heading = { fontFamily: 'Outfit, Inter, sans-serif', fontWeight: 620, letterSpacing: '-0.025em' };

export default createTheme({
  palette: {
    primary: { main: '#155341', dark: '#0d3d2f', light: '#338468' },
    secondary: { main: '#bd5117' },
    success: { main: '#23744e' },
    text: { primary: '#182e27', secondary: '#63736d', disabled: '#75847d' },
    background: { default: '#f6f8f5', paper: '#fff' },
    divider: '#dfe6e1',
  },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
    h4: { ...heading, fontSize: '2rem' }, h5: heading, h6: heading,
    button: { textTransform: 'none', fontWeight: 580, letterSpacing: '-0.01em' },
  },
  shape: { borderRadius: 6 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 9, padding: '9px 16px' } },
    },
    MuiCard: { styleOverrides: { root: { borderRadius: 14, border: '1px solid #dfe6e1', boxShadow: 'none' } } },
    MuiTableHead: {
      styleOverrides: { root: { '& .MuiTableCell-root': {
        backgroundColor: '#f6f8f5', color: '#52655e', fontWeight: 600,
        fontSize: '0.77rem', whiteSpace: 'nowrap',
      } } },
    },
    MuiTableRow: { styleOverrides: { root: { '&:hover': { backgroundColor: '#f7faf8' } } } },
    MuiTableCell: { styleOverrides: { root: { padding: '13px 16px', borderBottom: '1px solid #e9eeeb' } } },
    MuiTextField: {
      defaultProps: { variant: 'outlined', size: 'small', fullWidth: true },
      styleOverrides: { root: { '& .MuiOutlinedInput-root': {
        borderRadius: 9, '& fieldset': { borderColor: '#d5ded8' },
      } } },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 550 } } },
  },
});
