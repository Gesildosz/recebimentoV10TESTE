import { format } from 'date-fns';

export function exportToCsv<T extends Record<string, any>>(data: T[], filename: string) {
  console.log(`[ExportData] Tentando exportar dados para CSV. Nome do arquivo: ${filename}`);
  console.log("[ExportData] Dados a serem exportados:", data);
  if (!data || data.length === 0) {
    console.warn("[ExportData] Não há dados para exportar.");
    alert("Não há dados para exportar.");
    return;
  }

  // Extrair cabeçalhos (chaves do primeiro objeto)
  const headers = Object.keys(data[0]);

  // Formatar os dados para CSV
  const csvRows = [];
  csvRows.push(headers.map(header => `"${header}"`).join(',')); // Adiciona cabeçalhos com aspas

  for (const row of data) {
    const values = headers.map(header => {
      let value = row[header];
      if (value instanceof Date) {
        value = format(value, 'dd/MM/yyyy HH:mm:ss'); // Formata datas
      } else if (typeof value === 'object' && value !== null) {
        value = JSON.stringify(value); // Converte objetos para string JSON
      }
      // Escapa aspas duplas e envolve o valor em aspas se contiver vírgulas ou aspas
      return `"${String(value).replace(/"/g, '""')}"`;
    });
    csvRows.push(values.join(','));
  }

  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });

  // Cria um link para download
  const link = document.createElement('a');
  if (link.download !== undefined) { // Verifica se o navegador suporta o atributo download
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    console.log(`[ExportData] CSV "${filename}" gerado com sucesso.`);
    alert(`Dados exportados para "${filename}" com sucesso!`);
  } else {
    console.warn("[ExportData] Navegador não suporta download direto. Exibindo conteúdo CSV.");
    alert("Seu navegador não suporta a exportação direta de arquivos. Por favor, copie o conteúdo abaixo:\n\n" + csvString);
  }
}
