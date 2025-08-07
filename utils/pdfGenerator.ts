import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export async function generatePdfFromElement(elementId: string, filename: string) {
  console.log(`[PDF Generator] Tentando gerar PDF para o elemento ID: ${elementId}`);
  const input = document.getElementById(elementId);

  if (!input) {
    console.error(`[PDF Generator] Erro: Elemento com ID "${elementId}" não encontrado. Não é possível gerar PDF.`);
    alert(`Erro ao gerar PDF: Elemento com ID "${elementId}" não encontrado. Verifique o console para mais detalhes.`);
    return;
  }

  console.log(`[PDF Generator] Elemento encontrado:`, input);

  try {
    const canvas = await html2canvas(input, {
      scale: 2, // Aumenta a escala para melhor resolução
      useCORS: true, // Importante se houver imagens de diferentes origens
      windowWidth: input.scrollWidth, // Captura a largura total se o conteúdo transbordar
      windowHeight: input.scrollHeight, // Captura a altura total se o conteúdo transbordar
      logging: true, // Habilita logs detalhados do html2canvas
      allowTaint: true, // Permite que imagens de outras origens "contaminem" o canvas (útil para evitar erros CORS em alguns casos)
    });

    console.log('[PDF Generator] Canvas gerado:', canvas);

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4'); // 'p' para retrato, 'mm' para milímetros, 'a4' tamanho
    const imgWidth = 210; // Largura A4 em mm
    const pageHeight = 297; // Altura A4 em mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(filename);
    console.log(`[PDF Generator] PDF "${filename}" gerado com sucesso.`);

  } catch (error) {
    console.error("[PDF Generator] Ocorreu um erro ao gerar o PDF:", error);
    alert(`Ocorreu um erro ao gerar o PDF: ${error instanceof Error ? error.message : String(error)}. Verifique o console para mais detalhes.`);
  }
}
