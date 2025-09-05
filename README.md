# Convert Files TypeScript

Protótipo completo em TypeScript para processar documentos DOCX com data binding e conversão para PDF.

## Funcionalidades

✅ **Carregar template DOCX**: Lê arquivos DOCX existentes como templates
✅ **Data binding**: Insere dados dinâmicos usando placeholders `{variavel}`
✅ **Suporte a loops**: Usa `{#array}...{/array}` para repetir conteúdo
✅ **Condicionais**: Suporte a `{#if condition}...{/if}`
✅ **Funções auxiliares**: formatCurrency, formatDate, upperCase, lowerCase
✅ **Gerar DOCX**: Salva o documento preenchido
✅ **Converter para PDF**: Usa LibreOffice para conversão
✅ **Código assíncrono**: Usa async/await para operações I/O
✅ **Tipagem TypeScript**: Tipos completos para todas as funções
✅ **Tratamento de erros**: Try/catch com logs detalhados

## Instalação

```bash
npm install
```

## Dependências

- `docx-templates`: Para data binding em documentos DOCX
- `libreoffice-convert`: Para conversão DOCX → PDF
- `@types/node`: Tipagens TypeScript para Node.js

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

## Requisitos do Sistema

- **Node.js** 18+ com suporte a módulos ES
- **LibreOffice** instalado para conversão PDF:
  - Ubuntu/Debian: `sudo apt-get install libreoffice`
  - macOS: `brew install --cask libreoffice`
  - Windows: Download do site oficial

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

## Tratamento de Erros

O código inclui tratamento completo de erros:

- ✅ Verificação de existência do template
- ✅ Validação dos dados de entrada
- ✅ Logs detalhados de cada etapa
- ✅ Mensagens de erro específicas
- ✅ Instruções para instalação do LibreOffice

## Licença

MIT - Código open-source compatível

---

**Nota**: O template fornecido (`template.docx`) parece ter uma estrutura específica que requer variáveis particulares. Para usar com seus próprios templates, ajuste os dados conforme a estrutura do seu documento.