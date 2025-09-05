# Arquitetura Web API - Sistema de Geração de Relatórios

## Visão Geral

Este documento apresenta a arquitetura de uma Web API para geração de relatórios PDF a partir de templates DOCX, utilizando o conversor Docker existente.

## Diagrama C4 Model - Nível 1 (Context)

```mermaid
C4Context
    title Sistema de Geração de Relatórios - Contexto
    
    Person(user, "Usuário", "Desenvolvedor ou sistema cliente")
    System(reportApi, "Report Generation API", "Sistema de geração de relatórios PDF")
    System_Ext(docker, "Docker Engine", "Motor de containerização")
    System_Ext(storage, "File Storage", "Armazenamento de templates")
    
    Rel(user, reportApi, "Cadastra templates e solicita relatórios", "HTTPS/REST")
    Rel(reportApi, docker, "Executa conversão DOCX→PDF", "Docker API")
    Rel(reportApi, storage, "Armazena/recupera templates", "File System")
```

## Diagrama C4 Model - Nível 2 (Container)

```mermaid
C4Container
    title Sistema de Geração de Relatórios - Containers
    
    Person(user, "Cliente API", "Sistema ou usuário consumidor")
    
    Container_Boundary(api, "Report Generation API") {
        Container(webApi, "Web API", "Node.js/Express", "Endpoints REST para templates e relatórios")
        Container(templateService, "Template Service", "TypeScript", "Gerencia templates por projeto")
        Container(reportService, "Report Service", "TypeScript", "Processa geração de relatórios")
        Container(dockerConverter, "Docker Converter", "TypeScript", "Converte DOCX para PDF via Docker")
    }
    
    ContainerDb(templateStorage, "Template Storage", "File System", "Armazena templates DOCX")
    Container_Ext(dockerEngine, "Docker Engine", "Docker", "LibreOffice container")
    
    Rel(user, webApi, "POST /templates, POST /reports", "HTTPS/JSON")
    Rel(webApi, templateService, "Gerencia templates")
    Rel(webApi, reportService, "Solicita geração")
    Rel(reportService, dockerConverter, "Converte para PDF")
    Rel(templateService, templateStorage, "CRUD templates")
    Rel(dockerConverter, dockerEngine, "Executa conversão", "Docker API")
```

## Diagrama de Sequência - Geração de Relatório

```mermaid
sequenceDiagram
    participant Client as Cliente
    participant API as Web API
    participant TS as Template Service
    participant RS as Report Service
    participant DC as Docker Converter
    participant Docker as Docker Engine
    participant FS as File Storage
    
    Note over Client,FS: Fluxo de Geração de Relatório
    
    Client->>API: POST /reports<br/>{projectId, templateId, data}
    
    API->>TS: getTemplate(projectId, templateId)
    TS->>FS: readTemplate(templatePath)
    FS-->>TS: templateBuffer
    TS-->>API: templateBuffer
    
    API->>RS: generateReport(templateBuffer, data)
    
    Note over RS: Data binding no template DOCX
    RS->>RS: processTemplate(templateBuffer, data)
    
    RS->>DC: convertDocxToPdf(docxBuffer)
    
    alt Docker não inicializado
        DC->>DC: initialize()
        DC->>Docker: build/check image
        Docker-->>DC: image ready
    end
    
    DC->>Docker: run conversion container
    Docker->>Docker: LibreOffice convert DOCX→PDF
    Docker-->>DC: pdfBuffer
    
    DC-->>RS: pdfBuffer
    RS-->>API: pdfBuffer
    
    API-->>Client: HTTP 200<br/>Content-Type: application/pdf<br/>Binary PDF data
```

## Diagrama de Sequência - Cadastro de Template

```mermaid
sequenceDiagram
    participant Client as Cliente
    participant API as Web API
    participant TS as Template Service
    participant FS as File Storage
    
    Note over Client,FS: Fluxo de Cadastro de Template
    
    Client->>API: POST /templates<br/>{projectId, templateName, file}
    
    API->>API: validateTemplate(file)
    
    alt Template válido
        API->>TS: saveTemplate(projectId, templateName, fileBuffer)
        TS->>FS: writeFile(templatePath, fileBuffer)
        FS-->>TS: success
        TS-->>API: templateId
        API-->>Client: HTTP 201<br/>{templateId, message}
    else Template inválido
        API-->>Client: HTTP 400<br/>{error: "Invalid template"}
    end
```

## Estrutura da API

### Endpoints Principais

#### 1. Cadastro de Template
```http
POST /api/v1/projects/{projectId}/templates
Content-Type: multipart/form-data

Body:
- templateName: string
- file: DOCX file

Response 201:
{
  "templateId": "uuid",
  "message": "Template cadastrado com sucesso",
  "projectId": "string",
  "templateName": "string"
}
```

#### 2. Geração de Relatório
```http
POST /api/v1/reports/generate
Content-Type: application/json

Body:
{
  "projectId": "string",
  "templateId": "string",
  "data": {
    "campo1": "valor1",
    "campo2": "valor2",
    "tabela": [
      {"col1": "val1", "col2": "val2"},
      {"col1": "val3", "col2": "val4"}
    ]
  }
}

Response 200:
Content-Type: application/pdf
Content-Disposition: attachment; filename="report.pdf"
[Binary PDF Data]
```

#### 3. Listar Templates
```http
GET /api/v1/projects/{projectId}/templates

Response 200:
{
  "templates": [
    {
      "templateId": "uuid",
      "templateName": "string",
      "createdAt": "datetime",
      "updatedAt": "datetime"
    }
  ]
}
```

## Componentes Técnicos

### 1. Template Service
```typescript
interface ITemplateService {
  saveTemplate(projectId: string, templateName: string, fileBuffer: Buffer): Promise<string>;
  getTemplate(projectId: string, templateId: string): Promise<Buffer>;
  listTemplates(projectId: string): Promise<Template[]>;
  deleteTemplate(projectId: string, templateId: string): Promise<void>;
}
```

### 2. Report Service
```typescript
interface IReportService {
  generateReport(templateBuffer: Buffer, data: any): Promise<Buffer>;
  processTemplate(templateBuffer: Buffer, data: any): Promise<Buffer>;
}
```

### 3. Docker Converter Integration
```typescript
// Utiliza o DockerConverter existente
import { DockerConverter } from './docker-converter';

class ReportService implements IReportService {
  private dockerConverter: DockerConverter;
  
  constructor() {
    this.dockerConverter = new DockerConverter();
  }
  
  async initialize(): Promise<void> {
    await this.dockerConverter.initialize();
  }
  
  async generateReport(templateBuffer: Buffer, data: any): Promise<Buffer> {
    // 1. Processar data binding no template
    const docxBuffer = await this.processTemplate(templateBuffer, data);
    
    // 2. Converter para PDF usando Docker
    const pdfBuffer = await this.dockerConverter.convertDocxToPdf(docxBuffer);
    
    return pdfBuffer;
  }
}
```

## Estrutura de Diretórios

```
web-api/
├── src/
│   ├── controllers/
│   │   ├── template.controller.ts
│   │   └── report.controller.ts
│   ├── services/
│   │   ├── template.service.ts
│   │   ├── report.service.ts
│   │   └── docker-converter.ts (existente)
│   ├── models/
│   │   ├── template.model.ts
│   │   └── report.model.ts
│   ├── middleware/
│   │   ├── validation.middleware.ts
│   │   └── error.middleware.ts
│   ├── routes/
│   │   ├── template.routes.ts
│   │   └── report.routes.ts
│   └── app.ts
├── storage/
│   └── templates/
│       └── {projectId}/
│           └── {templateId}.docx
├── docker-input/
├── docker-output/
└── Dockerfile
```

## Fluxo de Dados

### 1. Data Binding
O sistema deve processar o JSON de dados e aplicar no template DOCX:
- Substituição de variáveis: `{{campo}}`
- Iteração de listas: `{{#tabela}} {{coluna}} {{/tabela}}`
- Condicionais: `{{#condicao}} conteúdo {{/condicao}}`

### 2. Conversão PDF
Utiliza o `DockerConverter` existente:
- Inicialização única do Docker
- Conversão rápida DOCX → PDF
- Retorno do buffer binário

### 3. Resposta HTTP
- Content-Type: `application/pdf`
- Content-Disposition: `attachment; filename="report.pdf"`
- Body: dados binários do PDF

## Vantagens da Arquitetura

- **Reutilização**: Aproveita o `DockerConverter` existente
- **Performance**: Docker inicializado uma vez, conversões rápidas
- **Escalabilidade**: API stateless, pode ser replicada
- **Flexibilidade**: Templates por projeto, data binding dinâmico
- **Segurança**: Validação de templates, isolamento via Docker
- **Manutenibilidade**: Separação clara de responsabilidades

## Considerações de Implementação

1. **Validação de Templates**: Verificar se o arquivo é um DOCX válido
2. **Gestão de Memória**: Limpar buffers após uso
3. **Rate Limiting**: Controlar número de conversões simultâneas
4. **Logging**: Registrar operações para auditoria
5. **Error Handling**: Tratamento robusto de erros Docker
6. **Backup**: Estratégia para backup de templates
7. **Monitoramento**: Métricas de performance e uso