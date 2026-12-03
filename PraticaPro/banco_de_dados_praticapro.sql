-- =====================================================================
-- BANCO DE DADOS: praticapro
-- Sistema ERP - Rafler Personalizados (Brindes Personalizados / Sublimação)
-- Eduardo Seixas - 2026
-- =====================================================================
-- Alterações em relação ao banco antigo (pizzariagraff):
--   * Removida tabela modalidade_nfe
--   * Removida tabela funcao_funcionario (vira campo string em funcionario)
--   * Removidas tabelas nfe, item_nfe, movimentacao_nfe (substituídas por
--     nota_entrada/nota_saida)
--   * Removidas tabelas produto_fornecedor, transp_item, transportadora_veiculo,
--     contas_pagar_avulsa, contas_pagar antiga, contas_receber antiga
--   * IDs migrados de BIGINT para INT
--   * PK de produto agora é codigo VARCHAR(10) (não mais id)
--   * PK de fornecedor agora é cpf_cnpj VARCHAR(14) (não mais id)
--   * Tamanhos de colunas reduzidos:
--       nome/razão social: 70   apelido: 30   email: 60
--       logradouro: 60          bairro: 30    observação: 300
--   * Salário agora é DECIMAL (não mais INT)
--   * Adicionadas tabelas cliente_email, cliente_telefone,
--     funcionario_email, funcionario_telefone
--   * Adicionada tabela modelo (ligada a marca)
--   * Adicionada tabela usuario (para autenticação JWT)
--   * Adicionadas tabelas servico, conta_pagar, conta_receber
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `praticapro` DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `praticapro`;


-- =====================================================================
-- TABELAS BASE (sem dependências)
-- =====================================================================

CREATE TABLE `pais` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(70) NOT NULL,
  `sigla` varchar(5) NOT NULL,
  `ddi` varchar(5) NOT NULL,
  `moeda` varchar(5) NOT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `categoria` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `categoria` varchar(60) NOT NULL,
  `ativo` tinyint(1) DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_categoria_nome` (`categoria`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `marca` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `marca` varchar(60) NOT NULL,
  `ativo` tinyint(1) DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_marca_nome` (`marca`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `modelo` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `modelo` varchar(60) NOT NULL,
  `marca_id` int(11) NOT NULL,
  `descricao` varchar(200) DEFAULT NULL,
  `ativo` tinyint(1) DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_modelo_nome` (`modelo`),
  KEY `fk_modelo_marca` (`marca_id`),
  CONSTRAINT `fk_modelo_marca` FOREIGN KEY (`marca_id`) REFERENCES `marca` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `unidade_medida` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(60) NOT NULL,
  `sigla` varchar(10) DEFAULT NULL,
  `ativo` tinyint(1) DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `forma_pagamento` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(60) NOT NULL,
  `descricao` varchar(200) DEFAULT NULL,
  `ativo` tinyint(1) DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `veiculo` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `placa` varchar(10) NOT NULL,
  `modelo` varchar(60) DEFAULT NULL,
  `marca` varchar(60) DEFAULT NULL,
  `ano` int(11) DEFAULT NULL,
  `capacidade` decimal(10,2) DEFAULT NULL,
  `ativo` tinyint(1) DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- TABELAS COM DEPENDÊNCIA SIMPLES
-- =====================================================================

CREATE TABLE `estado` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(70) NOT NULL,
  `uf` varchar(2) NOT NULL,
  `pais_id` int(11) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_estado_pais` (`pais_id`),
  CONSTRAINT `fk_estado_pais` FOREIGN KEY (`pais_id`) REFERENCES `pais` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `cidade` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(70) NOT NULL,
  `estado_id` int(11) NOT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_cidade_estado` (`estado_id`),
  CONSTRAINT `fk_cidade_estado` FOREIGN KEY (`estado_id`) REFERENCES `estado` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `condicao_pagamento` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `condicao_pagamento` varchar(60) NOT NULL,
  `numero_parcelas` int(11) NOT NULL DEFAULT 1,
  `a_vista` tinyint(1) NOT NULL DEFAULT 0,
  `percentual_juros` decimal(5,2) DEFAULT 0.00,
  `percentual_multa` decimal(5,2) DEFAULT 0.00,
  `percentual_desconto` decimal(5,2) DEFAULT 0.00,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_condicao_pagamento_nome` (`condicao_pagamento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `parcela_condicao_pagamento` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `condicao_pagamento_id` int(11) NOT NULL,
  `numero_parcela` int(11) NOT NULL,
  `dias` int(11) NOT NULL,
  `percentual` decimal(5,2) NOT NULL,
  `forma_pagamento_id` int(11) NOT NULL,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_parcela_condicao` (`condicao_pagamento_id`),
  KEY `fk_parcela_forma_pagamento` (`forma_pagamento_id`),
  CONSTRAINT `fk_parcela_condicao` FOREIGN KEY (`condicao_pagamento_id`) REFERENCES `condicao_pagamento` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_parcela_forma_pagamento` FOREIGN KEY (`forma_pagamento_id`) REFERENCES `forma_pagamento` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- PESSOAS (Transportadora, Fornecedor, Cliente, Funcionario)
-- =====================================================================

-- Transportadora: PK = cpf_cnpj (não mais id auto-incrementado)
CREATE TABLE `transportadora` (
  `cpf_cnpj` varchar(14) NOT NULL,
  `transportadora` varchar(70) NOT NULL,
  `apelido` varchar(30) DEFAULT NULL,
  `tipo` int(11) NOT NULL COMMENT '1=PF, 2=PJ',
  `rg_ie` varchar(20) DEFAULT NULL,
  `antt` varchar(20) DEFAULT NULL,
  `cep` varchar(8) DEFAULT NULL,
  `logradouro` varchar(60) DEFAULT NULL,
  `numero` varchar(10) DEFAULT NULL,
  `complemento` varchar(60) DEFAULT NULL,
  `bairro` varchar(30) DEFAULT NULL,
  `cidade_id` int(11) DEFAULT NULL,
  `nacionalidade_id` int(11) DEFAULT NULL,
  `observacao` varchar(300) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`cpf_cnpj`),
  KEY `fk_transportadora_cidade` (`cidade_id`),
  KEY `fk_transportadora_pais` (`nacionalidade_id`),
  CONSTRAINT `fk_transportadora_cidade` FOREIGN KEY (`cidade_id`) REFERENCES `cidade` (`id`),
  CONSTRAINT `fk_transportadora_pais` FOREIGN KEY (`nacionalidade_id`) REFERENCES `pais` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `transportadora_email` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `transportadora_cpf_cnpj` varchar(14) NOT NULL,
  `email` varchar(60) NOT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `principal` tinyint(1) NOT NULL DEFAULT 0,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_transportadora_email_pai` (`transportadora_cpf_cnpj`),
  CONSTRAINT `fk_transportadora_email_pai` FOREIGN KEY (`transportadora_cpf_cnpj`) REFERENCES `transportadora` (`cpf_cnpj`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `transportadora_telefone` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `transportadora_cpf_cnpj` varchar(14) NOT NULL,
  `telefone` varchar(15) NOT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `principal` tinyint(1) NOT NULL DEFAULT 0,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_transportadora_telefone_pai` (`transportadora_cpf_cnpj`),
  CONSTRAINT `fk_transportadora_telefone_pai` FOREIGN KEY (`transportadora_cpf_cnpj`) REFERENCES `transportadora` (`cpf_cnpj`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Fornecedor: PK = cpf_cnpj (não mais id auto-incrementado)
CREATE TABLE `fornecedor` (
  `cpf_cnpj` varchar(14) NOT NULL,
  `fornecedor` varchar(70) NOT NULL,
  `nome_fantasia` varchar(60) DEFAULT NULL,
  `tipo` int(11) NOT NULL COMMENT '1=PF, 2=PJ',
  `rg_ie` varchar(20) DEFAULT NULL,
  `email` varchar(60) NOT NULL,
  `telefone` varchar(15) NOT NULL,
  `contato` varchar(60) DEFAULT NULL,
  `cep` varchar(8) DEFAULT NULL,
  `logradouro` varchar(60) DEFAULT NULL,
  `numero` varchar(10) DEFAULT NULL,
  `complemento` varchar(60) DEFAULT NULL,
  `bairro` varchar(30) DEFAULT NULL,
  `cidade_id` int(11) DEFAULT NULL,
  `condicao_pagamento_id` int(11) DEFAULT NULL,
  `observacao` varchar(300) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`cpf_cnpj`),
  KEY `idx_fornecedor_nome` (`fornecedor`),
  KEY `fk_fornecedor_cidade` (`cidade_id`),
  KEY `fk_fornecedor_condicao_pagamento` (`condicao_pagamento_id`),
  CONSTRAINT `fk_fornecedor_cidade` FOREIGN KEY (`cidade_id`) REFERENCES `cidade` (`id`),
  CONSTRAINT `fk_fornecedor_condicao_pagamento` FOREIGN KEY (`condicao_pagamento_id`) REFERENCES `condicao_pagamento` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `fornecedor_email` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `fornecedor_cpf_cnpj` varchar(14) NOT NULL,
  `email` varchar(60) NOT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `principal` tinyint(1) NOT NULL DEFAULT 0,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_fornecedor_email_pai` (`fornecedor_cpf_cnpj`),
  CONSTRAINT `fk_fornecedor_email_pai` FOREIGN KEY (`fornecedor_cpf_cnpj`) REFERENCES `fornecedor` (`cpf_cnpj`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `fornecedor_telefone` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `fornecedor_cpf_cnpj` varchar(14) NOT NULL,
  `telefone` varchar(15) NOT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `principal` tinyint(1) NOT NULL DEFAULT 0,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_fornecedor_telefone_pai` (`fornecedor_cpf_cnpj`),
  CONSTRAINT `fk_fornecedor_telefone_pai` FOREIGN KEY (`fornecedor_cpf_cnpj`) REFERENCES `fornecedor` (`cpf_cnpj`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `cliente` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cliente` varchar(70) NOT NULL,
  `tipo` int(11) NOT NULL COMMENT '1=PF, 2=PJ',
  `cpf_cnpj` varchar(14) DEFAULT NULL,
  `rg_ie` varchar(20) DEFAULT NULL,
  `data_nascimento` date DEFAULT NULL,
  `email` varchar(60) NOT NULL,
  `telefone` varchar(15) NOT NULL,
  `contato` varchar(60) DEFAULT NULL,
  `cep` varchar(8) DEFAULT NULL,
  `logradouro` varchar(60) DEFAULT NULL,
  `numero` varchar(10) DEFAULT NULL,
  `complemento` varchar(60) DEFAULT NULL,
  `bairro` varchar(30) DEFAULT NULL,
  `cidade_id` int(11) DEFAULT NULL,
  `condicao_pagamento_id` int(11) DEFAULT NULL,
  `limite_credito` decimal(15,2) NOT NULL DEFAULT 0.00,
  `observacao` varchar(300) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cliente_cpf_cnpj` (`cpf_cnpj`),
  KEY `idx_cliente_nome` (`cliente`),
  KEY `fk_cliente_cidade` (`cidade_id`),
  KEY `fk_cliente_condicao_pagamento` (`condicao_pagamento_id`),
  CONSTRAINT `fk_cliente_cidade` FOREIGN KEY (`cidade_id`) REFERENCES `cidade` (`id`),
  CONSTRAINT `fk_cliente_condicao_pagamento` FOREIGN KEY (`condicao_pagamento_id`) REFERENCES `condicao_pagamento` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `cliente_email` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cliente_id` int(11) NOT NULL,
  `email` varchar(60) NOT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `principal` tinyint(1) NOT NULL DEFAULT 0,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_cliente_email_pai` (`cliente_id`),
  CONSTRAINT `fk_cliente_email_pai` FOREIGN KEY (`cliente_id`) REFERENCES `cliente` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `cliente_telefone` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cliente_id` int(11) NOT NULL,
  `telefone` varchar(15) NOT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `principal` tinyint(1) NOT NULL DEFAULT 0,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_cliente_telefone_pai` (`cliente_id`),
  CONSTRAINT `fk_cliente_telefone_pai` FOREIGN KEY (`cliente_id`) REFERENCES `cliente` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `funcionario` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `funcionario` varchar(70) NOT NULL,
  `apelido` varchar(60) DEFAULT NULL,
  `cpf` varchar(11) NOT NULL,
  `rg` varchar(20) DEFAULT NULL,
  `data_nascimento` date DEFAULT NULL,
  `sexo` varchar(1) DEFAULT NULL,
  `estado_civil` varchar(1) DEFAULT NULL,
  `nacionalidade` varchar(30) DEFAULT NULL,
  `email` varchar(60) DEFAULT NULL,
  `telefone` varchar(15) NOT NULL,
  `contato` varchar(60) DEFAULT NULL,
  `cep` varchar(8) DEFAULT NULL,
  `logradouro` varchar(60) DEFAULT NULL,
  `numero` varchar(10) DEFAULT NULL,
  `complemento` varchar(60) DEFAULT NULL,
  `bairro` varchar(30) DEFAULT NULL,
  `cidade_id` int(11) DEFAULT NULL,
  `funcao` varchar(60) NOT NULL,
  `salario` decimal(15,2) DEFAULT NULL,
  `comissao` decimal(5,2) DEFAULT 0.00 COMMENT 'Percentual de comissão',
  `data_admissao` date NOT NULL,
  `data_demissao` date DEFAULT NULL,
  `observacao` varchar(300) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_funcionario_cpf` (`cpf`),
  KEY `fk_funcionario_cidade` (`cidade_id`),
  CONSTRAINT `fk_funcionario_cidade` FOREIGN KEY (`cidade_id`) REFERENCES `cidade` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `funcionario_email` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `funcionario_id` int(11) NOT NULL,
  `email` varchar(60) NOT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `principal` tinyint(1) NOT NULL DEFAULT 0,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_funcionario_email_pai` (`funcionario_id`),
  CONSTRAINT `fk_funcionario_email_pai` FOREIGN KEY (`funcionario_id`) REFERENCES `funcionario` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `funcionario_telefone` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `funcionario_id` int(11) NOT NULL,
  `telefone` varchar(15) NOT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `principal` tinyint(1) NOT NULL DEFAULT 0,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_funcionario_telefone_pai` (`funcionario_id`),
  CONSTRAINT `fk_funcionario_telefone_pai` FOREIGN KEY (`funcionario_id`) REFERENCES `funcionario` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- AUTENTICAÇÃO
-- =====================================================================

CREATE TABLE `usuario` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(70) NOT NULL,
  `login` varchar(30) NOT NULL,
  `email` varchar(60) DEFAULT NULL,
  `senha` varchar(100) NOT NULL COMMENT 'Hash BCrypt',
  `perfil` varchar(20) NOT NULL DEFAULT 'OPERADOR' COMMENT 'ADMIN ou OPERADOR',
  `funcionario_id` int(11) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `ultimo_acesso` timestamp NULL DEFAULT NULL,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_usuario_login` (`login`),
  UNIQUE KEY `uk_usuario_email` (`email`),
  KEY `fk_usuario_funcionario` (`funcionario_id`),
  CONSTRAINT `fk_usuario_funcionario` FOREIGN KEY (`funcionario_id`) REFERENCES `funcionario` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- PRODUTOS E SERVIÇOS
-- =====================================================================

-- Produto: PK = codigo VARCHAR(10) (não mais id auto-incrementado)
CREATE TABLE `produto` (
  `codigo` varchar(10) NOT NULL,
  `produto` varchar(70) NOT NULL,
  `descricao` varchar(200) DEFAULT NULL,
  `preco` decimal(15,2) DEFAULT 0.00 COMMENT 'Valor de venda',
  `quantidade` decimal(15,3) DEFAULT 0.000 COMMENT 'Estoque atual',
  `percentual_desconto` decimal(5,2) DEFAULT 0.00,
  `imagem_url` varchar(255) DEFAULT NULL,
  `marca_id` int(11) DEFAULT NULL,
  `unidade_medida_id` int(11) DEFAULT NULL,
  `categoria_id` int(11) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`codigo`),
  KEY `idx_produto_nome` (`produto`),
  KEY `fk_produto_marca` (`marca_id`),
  KEY `fk_produto_unidade_medida` (`unidade_medida_id`),
  KEY `fk_produto_categoria` (`categoria_id`),
  CONSTRAINT `fk_produto_marca` FOREIGN KEY (`marca_id`) REFERENCES `marca` (`id`),
  CONSTRAINT `fk_produto_unidade_medida` FOREIGN KEY (`unidade_medida_id`) REFERENCES `unidade_medida` (`id`),
  CONSTRAINT `fk_produto_categoria` FOREIGN KEY (`categoria_id`) REFERENCES `categoria` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `servico` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `codigo` varchar(50) DEFAULT NULL,
  `servico` varchar(70) NOT NULL,
  `preco` decimal(15,2) NOT NULL,
  `percentual_desconto` decimal(5,2) DEFAULT 0.00,
  `tempo_estimado_minutos` int(11) NOT NULL,
  `imagem_url` varchar(255) DEFAULT NULL,
  `categoria_id` int(11) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_servico_codigo` (`codigo`),
  KEY `idx_servico_nome` (`servico`),
  KEY `fk_servico_categoria` (`categoria_id`),
  CONSTRAINT `fk_servico_categoria` FOREIGN KEY (`categoria_id`) REFERENCES `categoria` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- MOVIMENTAÇÃO (Notas de Entrada e Saída)
-- =====================================================================

CREATE TABLE `nota_entrada` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `numero` varchar(20) NOT NULL,
  `serie` varchar(10) NOT NULL,
  `chave_acesso` varchar(44) DEFAULT NULL,
  `data_emissao` date NOT NULL,
  `data_entrada` date NOT NULL,
  `fornecedor_cpf_cnpj` varchar(14) NOT NULL,
  `transportadora_cpf_cnpj` varchar(14) DEFAULT NULL,
  `condicao_pagamento_id` int(11) DEFAULT NULL,
  `valor_produtos` decimal(15,2) DEFAULT 0.00,
  `valor_frete` decimal(15,2) DEFAULT 0.00,
  `valor_seguro` decimal(15,2) DEFAULT 0.00,
  `valor_outras_despesas` decimal(15,2) DEFAULT 0.00,
  `valor_desconto` decimal(15,2) DEFAULT 0.00,
  `valor_icms` decimal(15,2) DEFAULT 0.00,
  `valor_ipi` decimal(15,2) DEFAULT 0.00,
  `valor_total` decimal(15,2) DEFAULT 0.00,
  `status` varchar(20) NOT NULL DEFAULT 'PENDENTE' COMMENT 'PENDENTE, CONFIRMADA, CANCELADA',
  `observacao` varchar(300) DEFAULT NULL,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `data_confirmacao` timestamp NULL DEFAULT NULL,
  `data_cancelamento` timestamp NULL DEFAULT NULL,
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_nota_entrada_num_serie_forn` (`numero`,`serie`,`fornecedor_cpf_cnpj`),
  KEY `fk_nota_entrada_fornecedor` (`fornecedor_cpf_cnpj`),
  KEY `fk_nota_entrada_transportadora` (`transportadora_cpf_cnpj`),
  KEY `fk_nota_entrada_condicao_pagamento` (`condicao_pagamento_id`),
  CONSTRAINT `fk_nota_entrada_fornecedor` FOREIGN KEY (`fornecedor_cpf_cnpj`) REFERENCES `fornecedor` (`cpf_cnpj`),
  CONSTRAINT `fk_nota_entrada_transportadora` FOREIGN KEY (`transportadora_cpf_cnpj`) REFERENCES `transportadora` (`cpf_cnpj`),
  CONSTRAINT `fk_nota_entrada_condicao_pagamento` FOREIGN KEY (`condicao_pagamento_id`) REFERENCES `condicao_pagamento` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `item_nota_entrada` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nota_entrada_id` int(11) NOT NULL,
  `produto_codigo` varchar(10) NOT NULL,
  `quantidade` decimal(15,3) NOT NULL,
  `valor_unitario` decimal(15,4) NOT NULL,
  `valor_desconto` decimal(15,2) DEFAULT 0.00,
  `valor_total` decimal(15,2) DEFAULT NULL,
  `observacao` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_item_ne_nota` (`nota_entrada_id`),
  KEY `fk_item_ne_produto` (`produto_codigo`),
  CONSTRAINT `fk_item_ne_nota` FOREIGN KEY (`nota_entrada_id`) REFERENCES `nota_entrada` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_item_ne_produto` FOREIGN KEY (`produto_codigo`) REFERENCES `produto` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `nota_saida` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `numero` varchar(20) NOT NULL,
  `serie` varchar(10) NOT NULL,
  `chave_acesso` varchar(44) DEFAULT NULL,
  `data_emissao` date NOT NULL,
  `data_saida` date NOT NULL,
  `cliente_id` int(11) NOT NULL,
  `transportadora_cpf_cnpj` varchar(14) DEFAULT NULL,
  `condicao_pagamento_id` int(11) DEFAULT NULL,
  `valor_produtos` decimal(15,2) DEFAULT 0.00,
  `valor_frete` decimal(15,2) DEFAULT 0.00,
  `valor_seguro` decimal(15,2) DEFAULT 0.00,
  `valor_outras_despesas` decimal(15,2) DEFAULT 0.00,
  `valor_desconto` decimal(15,2) DEFAULT 0.00,
  `valor_icms` decimal(15,2) DEFAULT 0.00,
  `valor_ipi` decimal(15,2) DEFAULT 0.00,
  `valor_total` decimal(15,2) DEFAULT 0.00,
  `status` varchar(20) NOT NULL DEFAULT 'PENDENTE' COMMENT 'PENDENTE, CONFIRMADA, CANCELADA',
  `observacao` varchar(300) DEFAULT NULL,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `data_confirmacao` timestamp NULL DEFAULT NULL,
  `data_cancelamento` timestamp NULL DEFAULT NULL,
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_nota_saida_num_serie` (`numero`,`serie`),
  KEY `fk_nota_saida_cliente` (`cliente_id`),
  KEY `fk_nota_saida_transportadora` (`transportadora_cpf_cnpj`),
  KEY `fk_nota_saida_condicao_pagamento` (`condicao_pagamento_id`),
  CONSTRAINT `fk_nota_saida_cliente` FOREIGN KEY (`cliente_id`) REFERENCES `cliente` (`id`),
  CONSTRAINT `fk_nota_saida_transportadora` FOREIGN KEY (`transportadora_cpf_cnpj`) REFERENCES `transportadora` (`cpf_cnpj`),
  CONSTRAINT `fk_nota_saida_condicao_pagamento` FOREIGN KEY (`condicao_pagamento_id`) REFERENCES `condicao_pagamento` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `item_nota_saida` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nota_saida_id` int(11) NOT NULL,
  `produto_codigo` varchar(10) NOT NULL,
  `quantidade` decimal(15,3) NOT NULL,
  `valor_unitario` decimal(15,4) NOT NULL,
  `valor_desconto` decimal(15,2) DEFAULT 0.00,
  `valor_total` decimal(15,2) DEFAULT NULL,
  `observacao` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_item_ns_nota` (`nota_saida_id`),
  KEY `fk_item_ns_produto` (`produto_codigo`),
  CONSTRAINT `fk_item_ns_nota` FOREIGN KEY (`nota_saida_id`) REFERENCES `nota_saida` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_item_ns_produto` FOREIGN KEY (`produto_codigo`) REFERENCES `produto` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- FINANCEIRO
-- =====================================================================

CREATE TABLE `conta_pagar` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `conta_pagar` varchar(200) NOT NULL COMMENT 'Descrição da conta',
  `numero_documento` varchar(60) DEFAULT NULL,
  `fornecedor_cpf_cnpj` varchar(14) NOT NULL,
  `forma_pagamento_id` int(11) DEFAULT NULL,
  `valor_original` decimal(15,2) NOT NULL,
  `valor_pago` decimal(15,2) DEFAULT 0.00,
  `data_emissao` date NOT NULL,
  `data_vencimento` date NOT NULL,
  `data_pagamento` date DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'PENDENTE' COMMENT 'PENDENTE, PAGA, PARCIAL, CANCELADA',
  `observacao` varchar(300) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_conta_pagar_fornecedor` (`fornecedor_cpf_cnpj`),
  KEY `fk_conta_pagar_forma_pagamento` (`forma_pagamento_id`),
  KEY `idx_conta_pagar_vencimento` (`data_vencimento`),
  KEY `idx_conta_pagar_status` (`status`),
  CONSTRAINT `fk_conta_pagar_fornecedor` FOREIGN KEY (`fornecedor_cpf_cnpj`) REFERENCES `fornecedor` (`cpf_cnpj`),
  CONSTRAINT `fk_conta_pagar_forma_pagamento` FOREIGN KEY (`forma_pagamento_id`) REFERENCES `forma_pagamento` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE `conta_receber` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `numero_documento` varchar(50) DEFAULT NULL,
  `numero_parcela` int(11) NOT NULL DEFAULT 1,
  `total_parcelas` int(11) NOT NULL DEFAULT 1,
  `cliente_id` int(11) DEFAULT NULL,
  `forma_pagamento_id` int(11) DEFAULT NULL,
  `nota_saida_id` int(11) DEFAULT NULL,
  `descricao` varchar(200) DEFAULT NULL,
  `valor_original` decimal(15,2) NOT NULL,
  `valor_juros` decimal(15,2) DEFAULT 0.00,
  `valor_multa` decimal(15,2) DEFAULT 0.00,
  `valor_desconto` decimal(15,2) DEFAULT 0.00,
  `valor_recebido` decimal(15,2) DEFAULT 0.00,
  `data_emissao` date NOT NULL,
  `data_vencimento` date NOT NULL,
  `data_recebimento` date DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'ABERTA' COMMENT 'ABERTA, RECEBIDA, PARCIAL, CANCELADA',
  `observacao` varchar(300) DEFAULT NULL,
  `data_cadastro` timestamp NOT NULL DEFAULT current_timestamp(),
  `data_alteracao` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp(),
  `usuario_cadastro` varchar(100) DEFAULT NULL,
  `usuario_alteracao` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_conta_receber_cliente` (`cliente_id`),
  KEY `fk_conta_receber_forma_pagamento` (`forma_pagamento_id`),
  KEY `fk_conta_receber_nota_saida` (`nota_saida_id`),
  KEY `idx_conta_receber_vencimento` (`data_vencimento`),
  KEY `idx_conta_receber_status` (`status`),
  CONSTRAINT `fk_conta_receber_cliente` FOREIGN KEY (`cliente_id`) REFERENCES `cliente` (`id`),
  CONSTRAINT `fk_conta_receber_forma_pagamento` FOREIGN KEY (`forma_pagamento_id`) REFERENCES `forma_pagamento` (`id`),
  CONSTRAINT `fk_conta_receber_nota_saida` FOREIGN KEY (`nota_saida_id`) REFERENCES `nota_saida` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =====================================================================
-- FIM DO SCRIPT
-- =====================================================================
