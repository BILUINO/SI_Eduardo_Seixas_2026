import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider } from './auth/AuthContext';
import AuthGuard from './auth/AuthGuard';
import LoginPage from './pages/Login/LoginPage';
import MainLayout from './components/Layout/MainLayout';
import DashboardPage from './pages/Dashboard/DashboardPage';
import CategoriaListPage from './pages/Categoria/CategoriaListPage';
import CategoriaFormPage from './pages/Categoria/CategoriaFormPage';
import MarcaListPage from './pages/Marca/MarcaListPage';
import MarcaFormPage from './pages/Marca/MarcaFormPage';
import UnidadeMedidaListPage from './pages/UnidadeMedida/UnidadeMedidaListPage';
import UnidadeMedidaFormPage from './pages/UnidadeMedida/UnidadeMedidaFormPage';
import FormaPagamentoListPage from './pages/FormaPagamento/FormaPagamentoListPage';
import FormaPagamentoFormPage from './pages/FormaPagamento/FormaPagamentoFormPage';
import PaisListPage from './pages/Pais/PaisListPage';
import PaisFormPage from './pages/Pais/PaisFormPage';
import EstadoListPage from './pages/Estado/EstadoListPage';
import EstadoFormPage from './pages/Estado/EstadoFormPage';
import CidadeListPage from './pages/Cidade/CidadeListPage';
import CidadeFormPage from './pages/Cidade/CidadeFormPage';
import ClienteListPage from './pages/Cliente/ClienteListPage';
import ClienteFormPage from './pages/Cliente/ClienteFormPage';
import FornecedorListPage from './pages/Fornecedor/FornecedorListPage';
import FornecedorFormPage from './pages/Fornecedor/FornecedorFormPage';
import TransportadoraListPage from './pages/Transportadora/TransportadoraListPage';
import TransportadoraFormPage from './pages/Transportadora/TransportadoraFormPage';
import FuncionarioListPage from './pages/Funcionario/FuncionarioListPage';
import FuncionarioFormPage from './pages/Funcionario/FuncionarioFormPage';
import UsuarioListPage from './pages/Usuario/UsuarioListPage';
import UsuarioFormPage from './pages/Usuario/UsuarioFormPage';
import VeiculoListPage from './pages/Veiculo/VeiculoListPage';
import VeiculoFormPage from './pages/Veiculo/VeiculoFormPage';
import ProdutoListPage from './pages/Produto/ProdutoListPage';
import ProdutoFormPage from './pages/Produto/ProdutoFormPage';
import CondicaoPagamentoListPage from './pages/CondicaoPagamento/CondicaoPagamentoListPage';
import CondicaoPagamentoFormPage from './pages/CondicaoPagamento/CondicaoPagamentoFormPage';
import ServicoListPage from './pages/Servico/ServicoListPage';
import ServicoFormPage from './pages/Servico/ServicoFormPage';
import NotaEntradaListPage from './pages/NotaEntrada/NotaEntradaListPage';
import NotaEntradaFormPage from './pages/NotaEntrada/NotaEntradaFormPage';
import ContaPagarListPage from './pages/ContaPagar/ContaPagarListPage';
import ContaPagarFormPage from './pages/ContaPagar/ContaPagarFormPage';

const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<AuthGuard><MainLayout /></AuthGuard>}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/categoria" element={<CategoriaListPage />} />
              <Route path="/categoria/:id" element={<CategoriaFormPage />} />
              <Route path="/marca" element={<MarcaListPage />} />
              <Route path="/marca/:id" element={<MarcaFormPage />} />
              <Route path="/unidade-medida" element={<UnidadeMedidaListPage />} />
              <Route path="/unidade-medida/:id" element={<UnidadeMedidaFormPage />} />
              <Route path="/forma-pagamento" element={<FormaPagamentoListPage />} />
              <Route path="/forma-pagamento/:id" element={<FormaPagamentoFormPage />} />
              <Route path="/pais" element={<PaisListPage />} />
              <Route path="/pais/:id" element={<PaisFormPage />} />
              <Route path="/estado" element={<EstadoListPage />} />
              <Route path="/estado/:id" element={<EstadoFormPage />} />
              <Route path="/cidade" element={<CidadeListPage />} />
              <Route path="/cidade/:id" element={<CidadeFormPage />} />
              <Route path="/cliente" element={<ClienteListPage />} />
              <Route path="/cliente/:id" element={<ClienteFormPage />} />
              <Route path="/fornecedor" element={<FornecedorListPage />} />
              <Route path="/fornecedor/:id" element={<FornecedorFormPage />} />
              <Route path="/transportadora" element={<TransportadoraListPage />} />
              <Route path="/transportadora/:id" element={<TransportadoraFormPage />} />
              <Route path="/funcionario" element={<FuncionarioListPage />} />
              <Route path="/funcionario/:id" element={<FuncionarioFormPage />} />
              <Route path="/usuario" element={<UsuarioListPage />} />
              <Route path="/usuario/:id" element={<UsuarioFormPage />} />
              <Route path="/veiculo" element={<VeiculoListPage />} />
              <Route path="/veiculo/:id" element={<VeiculoFormPage />} />
              <Route path="/produto" element={<ProdutoListPage />} />
              <Route path="/produto/:id" element={<ProdutoFormPage />} />
              <Route path="/condicao-pagamento" element={<CondicaoPagamentoListPage />} />
              <Route path="/condicao-pagamento/:id" element={<CondicaoPagamentoFormPage />} />
              <Route path="/servico" element={<ServicoListPage />} />
              <Route path="/servico/:id" element={<ServicoFormPage />} />
              <Route path="/nota-entrada" element={<NotaEntradaListPage />} />
              <Route path="/nota-entrada/:id" element={<NotaEntradaFormPage />} />
              <Route path="/conta-pagar" element={<ContaPagarListPage />} />
              <Route path="/conta-pagar/:id" element={<ContaPagarFormPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;