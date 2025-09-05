import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Classe para conversão DOCX para PDF usando Docker + LibreOffice
 */
export class DockerConverter {
    private readonly dockerInputDir: string;
    private readonly dockerOutputDir: string;
    private readonly imageName: string;
    private isInitialized: boolean = false;

    constructor() {
        this.dockerInputDir = path.resolve('./docker-input');
        this.dockerOutputDir = path.resolve('./docker-output');
        this.imageName = 'docx-to-pdf-converter';
    }

    /**
     * Inicializa o conversor Docker (deve ser chamado uma vez no início)
     */
    async initialize(): Promise<void> {
        if (this.isInitialized) {
            return;
        }

        console.log('🚀 Inicializando conversor Docker...');
        await this.checkDockerAvailability();
        await this.initializeDirectories();
        await this.buildDockerImage();
        this.isInitialized = true;
        console.log('✅ Conversor Docker inicializado com sucesso!');
    }

    /**
     * Inicializa os diretórios necessários para o Docker
     */
    private async initializeDirectories(): Promise<void> {
        await fs.promises.mkdir(this.dockerInputDir, { recursive: true });
        await fs.promises.mkdir(this.dockerOutputDir, { recursive: true });
    }

    /**
     * Verifica se o Docker está disponível
     */
    private async checkDockerAvailability(): Promise<void> {
        try {
            await execAsync('docker --version');
        } catch (error) {
            throw new Error('Docker não está instalado ou não está rodando. Por favor, instale o Docker primeiro.');
        }
    }

    /**
     * Constrói a imagem Docker se necessário
     */
    private async buildDockerImage(): Promise<void> {
        console.log('🔨 Verificando/construindo imagem Docker...');
        
        try {
            // Verificar se a imagem já existe
            await execAsync(`docker image inspect ${this.imageName}`);
            console.log('✅ Imagem Docker já existe');
        } catch (error) {
            // Imagem não existe, construir
            console.log('🏗️ Construindo imagem Docker (primeira execução)...');
            const { stdout, stderr } = await execAsync('docker build -t docx-to-pdf-converter .');
            
            if (stderr && !stderr.includes('SECURITY WARNING')) {
                console.warn('⚠️ Avisos durante build:', stderr);
            }
            
            console.log('✅ Imagem Docker construída com sucesso');
        }
    }

    /**
     * Converte DOCX para PDF usando Docker
     */
    async convertDocxToPdf(docxBuffer: Buffer, outputFileName: string = 'output'): Promise<Buffer> {
        if (!this.isInitialized) {
            throw new Error('DockerConverter não foi inicializado. Chame initialize() primeiro.');
        }

        const inputFileName = `${outputFileName}.docx`;
        const inputFilePath = path.join(this.dockerInputDir, inputFileName);
        const outputFilePath = path.join(this.dockerOutputDir, `${outputFileName}.pdf`);

        try {
            // 1. Salvar o arquivo DOCX no diretório de input
            console.log('📁 Preparando arquivo para conversão...');
            await fs.promises.writeFile(inputFilePath, docxBuffer);

            // 2. Limpar arquivo de output anterior se existir
            try {
                await fs.promises.unlink(outputFilePath);
            } catch (error) {
                // Arquivo não existe, tudo bem
            }

            // 3. Executar conversão via Docker
            console.log('🐳 Executando conversão via Docker...');
            const dockerCommand = [
                'docker run --rm',
                `-v "${this.dockerInputDir}:/app/input"`,
                `-v "${this.dockerOutputDir}:/app/output"`,
                this.imageName,
                `/app/convert.sh "${inputFileName}"`
            ].join(' ');

            const { stdout, stderr } = await execAsync(dockerCommand);
            
            if (stdout) {
                console.log('📄 Saída da conversão:', stdout.trim());
            }
            
            if (stderr) {
                console.warn('⚠️ Avisos:', stderr.trim());
            }

            // 4. Verificar se o PDF foi gerado
            try {
                await fs.promises.access(outputFilePath);
            } catch (error) {
                throw new Error(`PDF não foi gerado. Verifique se o arquivo DOCX é válido.`);
            }

            // 5. Ler e retornar o PDF
            const pdfBuffer = await fs.promises.readFile(outputFilePath);
            
            // 6. Limpar arquivos temporários
            await this.cleanup(inputFilePath, outputFilePath);
            
            console.log('✅ Conversão via Docker concluída com sucesso');
            return pdfBuffer;

        } catch (error) {
            // Limpar em caso de erro
            await this.cleanup(inputFilePath, outputFilePath);
            const errorMessage = error instanceof Error ? error.message : String(error);
            throw new Error(`Erro na conversão via Docker: ${errorMessage}`);
        }
    }

    /**
     * Limpa arquivos temporários
     */
    private async cleanup(inputFile: string, outputFile: string): Promise<void> {
        try {
            await fs.promises.unlink(inputFile);
        } catch (error) {
            // Arquivo pode não existir
        }
        
        try {
            await fs.promises.unlink(outputFile);
        } catch (error) {
            // Arquivo pode não existir
        }
    }

    /**
     * Obtém informações sobre o ambiente Docker
     */
    async getDockerInfo(): Promise<string> {
        try {
            const { stdout } = await execAsync('docker --version');
            return stdout.trim();
        } catch (error) {
            return 'Docker não disponível';
        }
    }
}