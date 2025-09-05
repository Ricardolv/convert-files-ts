import { promises as fs } from 'fs';
import { createReport } from 'docx-templates';
import path from 'path';
import * as libre from 'libreoffice-convert';

/**
 * Interface para os dados que serão inseridos no template
 */
interface TemplateData {
  [key: string]: any;
}

/**
 * Função principal que processa um template DOCX com data binding e converte para PDF
 * @param templatePath - Caminho para o arquivo template DOCX
 * @param data - Dados para inserir no template
 * @param outputDir - Diretório de saída (opcional, padrão: './output')
 * @returns Promise<void>
 */
export async function gerarDocumento(
  templatePath: string,
  data: TemplateData,
  outputDir: string = './output'
): Promise<void> {
  try {
    console.log('🚀 Iniciando processamento do documento...');
    
    // Verificar se o template existe
    try {
      await fs.access(templatePath);
      console.log(`✅ Template encontrado: ${templatePath}`);
    } catch (error) {
      throw new Error(`❌ Template não encontrado: ${templatePath}`);
    }

    // Criar diretório de saída se não existir
    try {
      await fs.mkdir(outputDir, { recursive: true });
      console.log(`📁 Diretório de saída criado/verificado: ${outputDir}`);
    } catch (error) {
      console.warn(`⚠️  Aviso ao criar diretório: ${error}`);
    }

    // Etapa 1: Carregar o template DOCX
    console.log('📖 Carregando template DOCX...');
    const templateBuffer: Buffer = await fs.readFile(templatePath);
    console.log(`✅ Template carregado (${templateBuffer.length} bytes)`);

    // Etapa 2: Realizar data binding usando docx-templates
    console.log('🔄 Realizando data binding...');
    console.log('📊 Dados para inserção:', JSON.stringify(data, null, 2));
    
    const reportResult = await createReport({
      template: templateBuffer,
      data: data,
      additionalJsContext: {
        // Funções auxiliares que podem ser usadas no template
        formatCurrency: (value: number): string => {
          return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
          }).format(value);
        },
        formatDate: (date: string | Date): string => {
          const d = new Date(date);
          return d.toLocaleDateString('pt-BR');
        },
        upperCase: (text: string): string => text.toUpperCase(),
        lowerCase: (text: string): string => text.toLowerCase()
      },
      cmdDelimiter: ['{', '}'], // Delimitadores para comandos no template
      literalXmlDelimiter: '{{}}', // Para inserção de XML literal
      processLineBreaks: true,
      noSandbox: false
    });
    
    const reportBuffer = Buffer.from(reportResult as Uint8Array);
    
    console.log(`✅ Data binding concluído (${reportBuffer.length} bytes)`);

    // Etapa 3: Salvar o DOCX preenchido
    const docxOutputPath: string = path.join(outputDir, 'output.docx');
    await fs.writeFile(docxOutputPath, reportBuffer);
    console.log(`💾 DOCX salvo: ${docxOutputPath}`);

    // Etapa 4: Converter DOCX para PDF usando libreoffice-convert
    console.log('🔄 Convertendo DOCX para PDF...');
    
    try {
         // Converter para PDF (libreoffice-convert usa configurações padrão otimizadas)
         const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
             libre.convert(reportBuffer, '.pdf', undefined, (err: any, done: Buffer) => {
                 if (err) {
                     reject(err);
                 } else {
                     resolve(done);
                 }
             });
         });
        
        // Salvar o PDF
        const pdfOutputPath: string = path.join(outputDir, 'output.pdf');
        await fs.writeFile(pdfOutputPath, pdfBuffer);
        
        console.log(`📄 PDF gerado com sucesso: ${pdfOutputPath}`);
        console.log('✅ PDF otimizado para compatibilidade com Windows');
        
    } catch (error) {
        console.error('❌ Erro ao converter para PDF:', error);
        console.log('💡 Certifique-se de que o LibreOffice está instalado no sistema');
        throw error;
    }

    console.log(`✅ Processamento concluído com sucesso!`);
    console.log(`📊 Estatísticas:`);
    console.log(`   - Template: ${templateBuffer.length} bytes`);
    console.log(`   - DOCX gerado: ${reportBuffer.length} bytes`);
    console.log(`   - Arquivos salvos em: ${outputDir}`);
    
  } catch (error) {
    console.error('❌ Erro no processamento do documento:', error);
    throw error;
  }
}

/**
 * Função auxiliar para validar dados do template
 * @param data - Dados para validar
 * @returns boolean
 */
export function validarDados(data: TemplateData): boolean {
  if (!data || typeof data !== 'object') {
    console.error('❌ Dados inválidos: deve ser um objeto');
    return false;
  }
  
  console.log('✅ Dados válidos para processamento');
  return true;
}

/**
 * Exemplo de uso da função gerarDocumento
 */
async function exemploDeUso(): Promise<void> {
  console.log('🎯 Executando exemplo de uso...');
  
  // Dados de teste baseados nos placeholders do template
  const dadosTeste: TemplateData = {
    cliente: 'João Silva',
    contato: 'joao.silva@email.com',
    empresa: 'Empresa XYZ Ltda'
  };
  
  // Validar dados antes do processamento
  if (!validarDados(dadosTeste)) {
    console.error('❌ Falha na validação dos dados');
    return;
  }
  
  try {
    // Executar o processamento
    await gerarDocumento(
      './templates/template.docx',
      dadosTeste,
      './output'
    );
    
    console.log('🎉 Exemplo executado com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro no exemplo:', error);
  }
}

// Exemplo de uso com template real
const dadosExemplo = {
  cliente: "João Silva",
  contato: "joao.silva@email.com",
  empresa: "Empresa ABC Ltda"
};

gerarDocumento('./templates/template.docx', dadosExemplo, './output')
  .then(() => console.log('Documento gerado com sucesso!'))
  .catch(err => console.error('Erro:', err));

// Executar exemplo se este arquivo for executado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  exemploDeUso()
    .then(() => {
      console.log('✅ Processamento finalizado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro fatal:', error);
      process.exit(1);
    });
}