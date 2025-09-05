# Convert Files TypeScript

Protótipo completo em TypeScript para processar documentos DOCX com data binding e conversão para PDF.

## Funcionalidades

✅ **Carregar template DOCX**: Lê arquivos DOCX existentes como templates
✅ **Data binding**: Insere dados dinâmicos usando placeholders `{variavel}`
✅ **Suporte a loops**: Usa `{#array}...{/array}` para repetir conteúdo
✅ **Condicionais**: Suporte a `{#if condition}...{/if}`
✅ **Funções auxiliares**: formatCurrency, formatDate, upperCase, lowerCase
✅ **Gerar DOCX**: Salva o documento preenchido
✅ **Converter para PDF**: Usa Docker com LibreOffice para conversão isolada
✅ **Código assíncrono**: Usa async/await para operações I/O
✅ **Tipagem TypeScript**: Tipos completos para todas as funções
✅ **Tratamento de erros**: Try/catch com logs detalhados

## Pré-requisitos

### Sistema Operacional
- **macOS**: 10.15+ (Catalina ou superior)
- **Linux**: Ubuntu 18.04+ / Debian 10+ / CentOS 7+
- **Windows**: Windows 10+ (com WSL2 recomendado)

### Software Necessário

1. **Node.js** (versão 18.0.0 ou superior)
   - Download: https://nodejs.org/
   - Verificar instalação: `node --version`

2. **npm** (incluído com Node.js)
   - Verificar instalação: `npm --version`

3. **Docker** (para conversão PDF isolada)
   - **macOS**: Docker Desktop - https://www.docker.com/products/docker-desktop
   - **Linux**: `sudo apt-get install docker.io` ou `sudo yum install docker`
   - **Windows**: Docker Desktop - https://www.docker.com/products/docker-desktop
   - Verificar instalação: `docker --version`

4. **Git** (para controle de versão)
   - Verificar instalação: `git --version`

## Passo a Passo de Instalação

### 1. Clonar o Repositório
```bash
git clone <url-do-repositorio>
cd convert-files-ts
```

### 2. Instalar Dependências
```bash
npm install
```

### 3. Configurar Docker para Conversão PDF
```bash
# Verificar se o Docker está instalado e rodando
docker --version
docker info

# Construir a imagem Docker para conversão
docker build -t docx-to-pdf-converter .

# Ou usar docker-compose (opcional)
docker-compose build
```

### 4. Compilar o Projeto
```bash
npm run build
```

### 5. Executar o Exemplo
```bash
npm run dev
```

## Dependências do Projeto

### Dependências de Produção
- **`docx-templates`** (^4.11.5): Biblioteca para data binding em documentos DOCX
  - Permite inserir dados dinâmicos em templates
  - Suporte a loops, condicionais e funções auxiliares
- **Docker**: Conversão de documentos usando LibreOffice em container isolado
  - Converte DOCX para PDF sem necessidade de LibreOffice local
  - Totalmente portável e isolado do sistema host

### Dependências de Desenvolvimento
- **`@types/node`** (^20.0.0): Tipagens TypeScript para Node.js
  - Fornece tipos para APIs nativas do Node.js
  - Necessário para desenvolvimento em TypeScript
- **`typescript`** (^5.0.0): Compilador TypeScript
  - Transpila código TypeScript para JavaScript
  - Fornece verificação de tipos em tempo de compilação

## Uso

### Função Principal

```typescript
import { gerarDocumento } from './src/index.js';

const dados = {
  nome: 'João Silva',
  email: 'joao@email.com',
  empresa: {
    nome: 'Empresa XYZ',
    cnpj: '12.345.678/0001-90'
  },
  itens: [
    { produto: 'Item 1', preco: 100.00 },
    { produto: 'Item 2', preco: 200.00 }
  ]
};

await gerarDocumento('./templates/template.docx', dados, './output');
```

### Executar Exemplo

```bash
npm run dev
```

## Estrutura do Template DOCX

O template deve usar a sintaxe do docx-templates:

- **Variáveis simples**: `{nome}`, `{email}`
- **Objetos aninhados**: `{empresa.nome}`, `{cliente.endereco}`
- **Loops**: `{#itens}Produto: {produto}{/itens}`
- **Condicionais**: `{#temDesconto}Desconto aplicado{/temDesconto}`
- **Funções**: `{formatCurrency(preco)}`, `{formatDate(data)}`

## Funções Auxiliares Disponíveis

- `formatCurrency(valor)`: Formata como moeda brasileira
- `formatDate(data)`: Formata data no padrão brasileiro
- `upperCase(texto)`: Converte para maiúsculas
- `lowerCase(texto)`: Converte para minúsculas

## Conversão PDF com Docker

### Vantagens da Solução Docker

✅ **Isolamento completo**: LibreOffice roda em container isolado
✅ **Sem dependências locais**: Não precisa instalar LibreOffice no host
✅ **Portabilidade**: Funciona igual em qualquer sistema com Docker
✅ **Consistência**: Mesma versão do LibreOffice em todos os ambientes
✅ **Segurança**: Processo de conversão isolado do sistema principal
✅ **Performance otimizada**: Imagem Docker construída apenas uma vez
✅ **Conversões rápidas**: Conversões subsequentes são muito mais rápidas

### Comandos Docker Úteis

```bash
# Construir a imagem
docker build -t docx-to-pdf-converter .

# Testar conversão manual
docker run --rm \
  -v "$(pwd)/input:/app/input" \
  -v "$(pwd)/output:/app/output" \
  docx-to-pdf-converter /app/convert.sh "arquivo.docx"

# Usar docker-compose
docker-compose up --build converter

# Modo desenvolvimento (shell interativo)
docker-compose run converter-dev
```

### Estrutura de Arquivos Docker

- `Dockerfile`: Imagem Ubuntu com LibreOffice
- `docker-compose.yml`: Orquestração dos serviços
- `docker-input/`: Diretório para arquivos DOCX
- `docker-output/`: Diretório para PDFs gerados

### Otimização de Performance

A solução foi otimizada para máxima performance:

🚀 **Inicialização única**: A imagem Docker é construída apenas uma vez no início
⚡ **Conversões rápidas**: Conversões subsequentes não precisam reconstruir a imagem
📈 **Escalabilidade**: Ideal para processamento em lote de múltiplos documentos

```typescript
// Exemplo de uso otimizado
import { DockerConverter } from './src/docker-converter.js';

const converter = new DockerConverter();

// Inicializar apenas uma vez
await converter.initialize();

// Múltiplas conversões rápidas
for (const documento of documentos) {
  await converter.convertDocxToPdf(documento.buffer, documento.nome);
}
```

## Requisitos do Sistema

- **Node.js** 18+ com suporte a módulos ES
- **Docker** para conversão PDF isolada:
  - Instalar Docker Desktop (macOS/Windows)
  - Ou Docker Engine (Linux)
  - Verificar: `docker --version`

## Estrutura do Projeto

```
convert-files-ts/
├── src/
│   └── index.ts          # Código principal
├── templates/
│   └── template.docx     # Template de exemplo
├── output/               # Arquivos gerados
│   ├── output.docx
│   └── output.pdf
├── package.json
├── tsconfig.json
└── README.md
```

## Scripts Disponíveis

- `npm run build`: Compila TypeScript
- `npm run dev`: Compila e executa exemplo
- `npm start`: Executa código compilado
- `npm run clean`: Remove arquivos compilados

## Exemplo de Dados

O código inclui um exemplo completo com:

```typescript
const dadosTeste = {
  nome: 'João Silva',
  cliente: {
    nome: 'João Silva',
    email: 'joao.silva@email.com',
    telefone: '(11) 99999-9999'
  },
  empresa: {
    nome: 'Empresa XYZ Ltda',
    cnpj: '12.345.678/0001-90'
  },
  itens: [
    { produto: 'Notebook Dell', quantidade: 2, preco: 2500.00 },
    { produto: 'Mouse Wireless', quantidade: 5, preco: 50.00 }
  ],
  total: 5265.00,
  dataFormatada: '05/09/2025'
};
```

## Execução e Testes

### Executar o Projeto

1. **Desenvolvimento** (compila e executa automaticamente):
   ```bash
   npm run dev
   ```

2. **Produção** (compilar primeiro, depois executar):
   ```bash
   npm run build
   npm start
   ```

3. **Limpar arquivos compilados**:
   ```bash
   npm run clean
   ```

### Verificar Saída

Após a execução bem-sucedida, verifique os arquivos gerados:

```bash
ls -la output/
# Deve mostrar:
# output.docx - Documento DOCX preenchido
# output.pdf  - Documento convertido para PDF
```

### Logs de Execução

O sistema exibe logs detalhados durante a execução:

```
📄 Carregando template: ./templates/template.docx
📊 Processando dados...
✅ Documento DOCX salvo: ./output/output.docx
🔄 Convertendo para PDF...
✅ Documento PDF salvo: ./output/output.pdf
⏱️  Tempo total: 1.234s
📈 Estatísticas: 2 arquivos gerados
```

## Solução de Problemas

### Erro: "soffice not found"
**Problema**: LibreOffice não está instalado ou não está no PATH

**Solução**:
```bash
# Verificar se está instalado
which soffice

# Se não estiver, instalar:
# macOS:
brew install --cask libreoffice

# Ubuntu/Debian:
sudo apt-get install libreoffice

# Verificar novamente
soffice --version
```

### Erro: "Template not found"
**Problema**: Arquivo template.docx não existe

**Solução**:
1. Verificar se o arquivo existe: `ls -la templates/template.docx`
2. Criar o diretório se necessário: `mkdir -p templates`
3. Adicionar um template DOCX válido no diretório `templates/`

### Erro: "Cannot find module"
**Problema**: Dependências não instaladas

**Solução**:
```bash
# Limpar cache e reinstalar
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Erro de Compilação TypeScript
**Problema**: Erros de tipo ou sintaxe

**Solução**:
```bash
# Verificar erros de compilação
npx tsc --noEmit

# Compilar com detalhes
npm run build -- --verbose
```

### Performance Lenta
**Problema**: Conversão PDF muito lenta

**Possíveis causas**:
- LibreOffice versão antiga
- Documento muito grande
- Sistema com pouca memória

**Soluções**:
- Atualizar LibreOffice para versão mais recente
- Otimizar o template DOCX (remover imagens desnecessárias)
- Aumentar memória disponível para Node.js: `node --max-old-space-size=4096`

## Tratamento de Erros

O código inclui tratamento completo de erros:

- ✅ Verificação de existência do template
- ✅ Validação dos dados de entrada
- ✅ Logs detalhados de cada etapa
- ✅ Mensagens de erro específicas
- ✅ Instruções para instalação do LibreOffice
- ✅ Timeout para operações de conversão
- ✅ Validação de tipos TypeScript
- ✅ Rollback automático em caso de falha

## Contribuição

### Como Contribuir

1. **Fork** o repositório
2. **Clone** seu fork: `git clone <seu-fork>`
3. **Crie** uma branch: `git checkout -b feature/nova-funcionalidade`
4. **Faça** suas alterações
5. **Teste** as mudanças: `npm run dev`
6. **Commit** suas alterações: `git commit -m "feat: adiciona nova funcionalidade"`
7. **Push** para sua branch: `git push origin feature/nova-funcionalidade`
8. **Abra** um Pull Request

### Padrões de Código

- Use **TypeScript** para tipagem estática
- Siga as convenções do **ESLint** (se configurado)
- Adicione **comentários** para código complexo
- Mantenha **funções pequenas** e focadas
- Use **async/await** para operações assíncronas

### Testes

Antes de enviar um PR, certifique-se de que:

```bash
# Código compila sem erros
npm run build

# Exemplo funciona corretamente
npm run dev

# Arquivos são gerados no diretório output/
ls -la output/
```

## Roadmap

### Funcionalidades Planejadas

- [ ] **Suporte a múltiplos templates** em uma única execução
- [ ] **Interface CLI** para uso via linha de comando
- [ ] **API REST** para integração com outros sistemas
- [ ] **Suporte a imagens dinâmicas** nos templates
- [ ] **Validação de schema** para dados de entrada
- [ ] **Cache de templates** para melhor performance
- [ ] **Suporte a outros formatos** (ODT, RTF)
- [ ] **Testes automatizados** (Jest/Mocha)
- [ ] **Docker** para containerização
- [ ] **CI/CD** com GitHub Actions

### Melhorias Técnicas

- [ ] **Logging estruturado** com Winston
- [ ] **Configuração via arquivo** (config.json)
- [ ] **Métricas de performance** detalhadas
- [ ] **Suporte a plugins** personalizados
- [ ] **Documentação API** com JSDoc

## Licença

MIT - Código open-source compatível

## Suporte

### Documentação
- **README.md**: Documentação principal (este arquivo)
- **Código fonte**: Comentários inline no código
- **Templates**: Exemplos na pasta `templates/`

### Comunidade
- **Issues**: Reporte bugs ou solicite funcionalidades
- **Discussions**: Tire dúvidas e compartilhe ideias
- **Pull Requests**: Contribua com código

### Contato
Para dúvidas específicas sobre implementação ou uso avançado, abra uma **Issue** no repositório.

---

## Notas Importantes

⚠️ **Template Específico**: O template fornecido (`template.docx`) tem uma estrutura específica que requer variáveis particulares. Para usar com seus próprios templates, ajuste os dados conforme a estrutura do seu documento.

📋 **Placeholders**: Certifique-se de que os placeholders no template DOCX correspondam exatamente aos nomes das propriedades nos dados fornecidos.

🔧 **LibreOffice**: A conversão para PDF depende do LibreOffice. Certifique-se de que está instalado e funcionando corretamente.

💾 **Arquivos de Saída**: Os arquivos são salvos no diretório `output/`. Certifique-se de que o diretório existe e tem permissões de escrita.

🚀 **Performance**: Para documentos grandes ou processamento em lote, considere implementar processamento assíncrono ou em paralelo.