# Dockerfile para conversão DOCX para PDF usando LibreOffice
FROM ubuntu:22.04

# Evitar prompts interativos durante a instalação
ENV DEBIAN_FRONTEND=noninteractive

# Instalar LibreOffice e dependências necessárias
RUN apt-get update && apt-get install -y \
    libreoffice \
    libreoffice-writer \
    fonts-liberation \
    fonts-dejavu-core \
    fontconfig \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Criar diretório de trabalho
WORKDIR /app

# Criar diretórios para input e output
RUN mkdir -p /app/input /app/output

# Script de conversão
RUN echo '#!/bin/bash\n\
set -e\n\
\n\
# Verificar se o arquivo de entrada existe\n\
if [ ! -f "/app/input/$1" ]; then\n\
    echo "Erro: Arquivo /app/input/$1 não encontrado"\n\
    exit 1\n\
fi\n\
\n\
# Converter DOCX para PDF\n\
echo "Convertendo $1 para PDF..."\n\
# Redireciona stderr para /dev/null para suprimir warnings do LibreOffice\n\
libreoffice --headless --convert-to pdf --outdir /app/output "/app/input/$1" 2>/dev/null || {\n\
    # Se falhou, tenta novamente sem suprimir erros para debug\n\
    libreoffice --headless --convert-to pdf --outdir /app/output "/app/input/$1"\n\
}\n\
\n\
# Verificar se a conversão foi bem-sucedida\n\
output_file="/app/output/$(basename "$1" .docx).pdf"\n\
if [ -f "$output_file" ]; then\n\
    echo "Conversão concluída: $(basename "$output_file")"\n\
    ls -la "$output_file"\n\
else\n\
    echo "Erro: Falha na conversão"\n\
    exit 1\n\
fi' > /app/convert.sh

# Tornar o script executável
RUN chmod +x /app/convert.sh

# Comando padrão
CMD ["/app/convert.sh"]