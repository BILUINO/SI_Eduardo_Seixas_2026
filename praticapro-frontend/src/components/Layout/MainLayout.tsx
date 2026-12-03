import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Avatar, Box, Button, ClickAwayListener, Divider, Grow, IconButton,
  ListItemIcon, ListItemText, MenuItem, MenuList, Paper, Popper, Toolbar, Tooltip, Typography,
} from '@mui/material';
import {
  Category, LocalOffer, Straighten, Payments, EventNote, DirectionsCar,
  Public, Map, LocationCity, Person, Factory, LocalShipping, Badge, ManageAccounts,
  Inventory2, Build, MoveToInbox, Outbox, ArrowCircleUp, ArrowCircleDown,
  Logout, Storefront, KeyboardArrowDown, ChevronRight, AccountBalance, TravelExplore,
} from '@mui/icons-material';
import { useAuth } from '../../auth/AuthContext';

// cores do menu (mesma paleta escura do projeto)
const cores = {
  fundo: '#111827',
  fundoHover: 'rgba(255,255,255,0.08)',
  ativo: '#1976d2',
  texto: '#e2e8f0',
  textoFraco: '#94a3b8',
};

// item de menu: pode ser link (path), submenu (filhos) ou separador (divisor)
interface ItemMenu {
  label?: string;
  path?: string;
  icon?: ReactNode;
  filhos?: ItemMenu[];
  divisor?: boolean;
}
interface GrupoMenu { titulo: string; path?: string; itens?: ItemMenu[] }

const menuConfig: GrupoMenu[] = [
  { titulo: 'Dashboard', path: '/' },
  {
    titulo: 'Cadastros',
    itens: [
      { label: 'Categoria', path: '/categoria', icon: <Category /> },
      { label: 'Marca', path: '/marca', icon: <LocalOffer /> },
      { label: 'Unidade de Medida', path: '/unidade-medida', icon: <Straighten /> },
      { divisor: true },
      {
        label: 'Pagamento', icon: <AccountBalance />, filhos: [
          { label: 'Forma de Pagamento', path: '/forma-pagamento', icon: <Payments /> },
          { label: 'Condição de Pagamento', path: '/condicao-pagamento', icon: <EventNote /> },
        ],
      },
      {
        label: 'Localização', icon: <TravelExplore />, filhos: [
          { label: 'País', path: '/pais', icon: <Public /> },
          { label: 'Estado', path: '/estado', icon: <Map /> },
          { label: 'Cidade', path: '/cidade', icon: <LocationCity /> },
        ],
      },
      { divisor: true },
      { label: 'Veículo', path: '/veiculo', icon: <DirectionsCar /> },
    ],
  },
  {
    titulo: 'Pessoas',
    itens: [
      { label: 'Cliente', path: '/cliente', icon: <Person /> },
      { label: 'Fornecedor', path: '/fornecedor', icon: <Factory /> },
      { label: 'Transportadora', path: '/transportadora', icon: <LocalShipping /> },
      { divisor: true },
      { label: 'Funcionário', path: '/funcionario', icon: <Badge /> },
      { label: 'Usuário', path: '/usuario', icon: <ManageAccounts /> },
    ],
  },
  {
    titulo: 'Produtos e Serviços',
    itens: [
      { label: 'Produto', path: '/produto', icon: <Inventory2 /> },
      { label: 'Serviço', path: '/servico', icon: <Build /> },
    ],
  },
  {
    titulo: 'Movimentação',
    itens: [
      { label: 'Nota de Entrada (Compra)', path: '/nota-entrada', icon: <MoveToInbox /> },
      { label: 'Nota de Saída (Venda)', path: '/nota-saida', icon: <Outbox /> },
    ],
  },
  {
    titulo: 'Financeiro',
    itens: [
      { label: 'Contas a Pagar', path: '/conta-pagar', icon: <ArrowCircleUp /> },
      { label: 'Contas a Receber', path: '/conta-receber', icon: <ArrowCircleDown /> },
    ],
  },
];

// todos os caminhos dentro de um grupo/submenu (para destacar o menu ativo)
const caminhos = (itens: ItemMenu[] = []): string[] =>
  itens.flatMap(i => [...(i.path ? [i.path] : []), ...caminhos(i.filhos)]);

export default function MainLayout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [grupoAberto, setGrupoAberto] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [subAberto, setSubAberto] = useState<string | null>(null);
  const subAnchorRef = useRef<HTMLElement | null>(null);

  const estaAtivo = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname === path || location.pathname.startsWith(path + '/');

  const fechar = () => { setGrupoAberto(null); setAnchor(null); setSubAberto(null); };

  const abrirGrupo = (g: GrupoMenu, el: HTMLElement) => {
    setGrupoAberto(g.titulo); setAnchor(el); setSubAberto(null);
  };

  const irPara = (path: string) => { fechar(); navigate(path); };

  const grupo = menuConfig.find(g => g.titulo === grupoAberto);
  const itemSub = grupo?.itens?.find(i => i.label === subAberto);

  const menuItemSx = (ativo: boolean) => ({
    fontSize: 14, py: 0.9, pr: 3, minWidth: 240,
    color: ativo ? 'primary.main' : 'text.primary',
    fontWeight: ativo ? 600 : 400,
    bgcolor: ativo ? 'rgba(25,118,210,0.08)' : 'transparent',
    '& .MuiListItemIcon-root': { minWidth: 34, color: ativo ? 'primary.main' : 'text.secondary' },
    '& .MuiSvgIcon-root': { fontSize: 20 },
  });

  const paperSx = { mt: 0.5, borderRadius: 2, border: '1px solid #e5e7eb', boxShadow: '0 10px 30px rgba(0,0,0,0.12)' };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fb' }}>
      {/* ================= TOP BAR ================= */}
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: cores.fundo }}>
        <Toolbar variant="dense" sx={{ minHeight: 56, gap: 1 }}>
          {/* Logo */}
          <Box onClick={() => irPara('/')}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mr: 3, cursor: 'pointer' }}>
            <Box sx={{
              width: 34, height: 34, borderRadius: 2, bgcolor: cores.ativo,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Storefront sx={{ color: '#fff', fontSize: 20 }} />
            </Box>
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              <Typography sx={{ color: '#fff', fontWeight: 700, lineHeight: 1.1, fontSize: 15 }}>PraticaPro</Typography>
              <Typography sx={{ color: cores.textoFraco, fontSize: 11 }}>Rafler Personalizados</Typography>
            </Box>
          </Box>

          {/* Grupos do menu */}
          <Box sx={{ display: 'flex', alignItems: 'stretch', flexGrow: 1, height: 56, overflowX: 'auto' }}>
            {menuConfig.map((g) => {
              const ativo = g.path ? estaAtivo(g.path) : caminhos(g.itens).some(estaAtivo);
              const aberto = grupoAberto === g.titulo;
              return (
                <Button
                  key={g.titulo}
                  onClick={(e) => {
                    if (g.path) { irPara(g.path); return; }
                    if (aberto) fechar(); else abrirGrupo(g, e.currentTarget);
                  }}
                  // com um menu já aberto, passar o mouse em outro grupo troca o menu (igual sistema desktop)
                  onMouseEnter={(e) => { if (grupoAberto && !g.path && !aberto) abrirGrupo(g, e.currentTarget); }}
                  endIcon={g.itens ? <KeyboardArrowDown sx={{ transition: '0.2s', transform: aberto ? 'rotate(180deg)' : 'none' }} /> : undefined}
                  sx={{
                    color: ativo || aberto ? '#fff' : cores.texto,
                    textTransform: 'none', fontSize: 14, fontWeight: ativo ? 600 : 500,
                    px: 1.75, borderRadius: 0, whiteSpace: 'nowrap',
                    bgcolor: aberto ? cores.fundoHover : 'transparent',
                    borderBottom: '3px solid',
                    borderColor: ativo ? cores.ativo : 'transparent',
                    '&:hover': { bgcolor: cores.fundoHover },
                    '& .MuiButton-endIcon': { ml: 0.25 },
                  }}
                >
                  {g.titulo}
                </Button>
              );
            })}
          </Box>

          {/* Usuário */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: cores.ativo, fontSize: 14 }}>
              {usuario?.nome?.charAt(0).toUpperCase()}
            </Avatar>
            <Typography noWrap sx={{ color: cores.texto, fontSize: 14, display: { xs: 'none', lg: 'block' }, maxWidth: 140 }}>
              {usuario?.nome}
            </Typography>
            <Tooltip title="Sair">
              <IconButton size="small" onClick={() => { logout(); navigate('/login'); }}
                sx={{ color: cores.textoFraco, '&:hover': { color: '#fff', bgcolor: cores.fundoHover } }}>
                <Logout fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      {/* ================= DROPDOWN DO GRUPO ================= */}
      <Popper open={!!grupo?.itens && !!anchor} anchorEl={anchor} placement="bottom-start"
        transition sx={{ zIndex: (t) => t.zIndex.appBar + 1 }}>
        {({ TransitionProps }) => (
          <Grow {...TransitionProps} style={{ transformOrigin: 'left top' }}>
            <Paper sx={paperSx}>
              <ClickAwayListener onClickAway={(e) => {
                // clique no próprio botão do grupo já é tratado no onClick dele
                if (anchor && anchor.contains(e.target as Node)) return;
                fechar();
              }}>
                <MenuList dense autoFocusItem onKeyDown={(e) => { if (e.key === 'Escape') fechar(); }}>
                  {grupo?.itens?.map((item, i) => {
                    if (item.divisor) return <Divider key={`d${i}`} sx={{ my: 0.5 }} />;
                    if (item.filhos) {
                      const ativo = caminhos(item.filhos).some(estaAtivo);
                      return (
                        <MenuItem key={item.label} sx={menuItemSx(ativo || subAberto === item.label)}
                          onMouseEnter={(e) => { subAnchorRef.current = e.currentTarget; setSubAberto(item.label!); }}
                          onClick={(e) => { subAnchorRef.current = e.currentTarget; setSubAberto(item.label!); }}>
                          <ListItemIcon>{item.icon}</ListItemIcon>
                          <ListItemText primaryTypographyProps={{ fontSize: 14 }}>{item.label}</ListItemText>
                          <ChevronRight fontSize="small" sx={{ ml: 2, color: 'text.secondary' }} />
                        </MenuItem>
                      );
                    }
                    const ativo = estaAtivo(item.path!);
                    return (
                      <MenuItem key={item.path} sx={menuItemSx(ativo)}
                        onMouseEnter={() => setSubAberto(null)}
                        onClick={() => irPara(item.path!)}>
                        <ListItemIcon>{item.icon}</ListItemIcon>
                        <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 'inherit' }}>{item.label}</ListItemText>
                      </MenuItem>
                    );
                  })}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>

      {/* ================= SUBMENU (abre ao lado) ================= */}
      <Popper open={!!itemSub && !!subAnchorRef.current} anchorEl={subAnchorRef.current} placement="right-start"
        sx={{ zIndex: (t) => t.zIndex.appBar + 2 }}
        modifiers={[{ name: 'offset', options: { offset: [-6, 4] } }]}>
        <Paper sx={paperSx}>
          <MenuList dense>
            {itemSub?.filhos?.map((f) => (
              <MenuItem key={f.path} sx={menuItemSx(estaAtivo(f.path!))} onClick={() => irPara(f.path!)}>
                <ListItemIcon>{f.icon}</ListItemIcon>
                <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 'inherit' }}>{f.label}</ListItemText>
              </MenuItem>
            ))}
          </MenuList>
        </Paper>
      </Popper>

      {/* ================= CONTEÚDO ================= */}
      <Box component="main" sx={{ p: 3, maxWidth: 1600, mx: 'auto' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
