import jsPDF from 'jspdf';

export const generateTicket = (orden, items) => {
  // 1. Configuración del documento (80mm de ancho, altura variable estimada)
  // Calculamos una altura dinámica basada en la cantidad de productos
  const estimatedHeight = 100 + (items.length * 10) + 50; 
  
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [80, estimatedHeight] // Ancho 80mm (estándar térmico)
  });

  // Variables de posición
  let y = 10; // Cursor vertical inicial
  const pageWidth = 80;
  const margin = 5;
  const contentWidth = pageWidth - (margin * 2);

  // --- HELPER: Centrar Texto ---
  const centerText = (text, yPos, size = 10, font = 'normal') => {
    doc.setFontSize(size);
    doc.setFont('helvetica', font);
    doc.text(text, pageWidth / 2, yPos, { align: 'center' });
  };

  // --- HELPER: Línea Separadora ---
  const drawLine = (yPos) => {
    doc.setLineWidth(0.1);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    return yPos + 4;
  };

  // 1. ENCABEZADO
  centerText('RESTAURANTE HALCÓN', y, 12, 'bold');
  y += 5;
  centerText('RUC: 20123456789', y, 9); // Opcional
  y += 5;
  centerText('Av. Siempre Viva 123, Arequipa', y, 8);
  y += 8;

  // 2. DATOS DE LA ORDEN
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  
  doc.text(`Fecha: ${new Date().toLocaleString()}`, margin, y);
  y += 4;
  doc.text(`Ticket N°: ${orden.id ? orden.id.toString().padStart(6, '0') : '---'}`, margin, y);
  y += 4;
  doc.text(`Cliente: ${orden.cliente || 'Público General'}`, margin, y);
  y += 4;
  if (orden.mesa) {
      // Si viene el objeto mesa completo o solo el ID/Código
      const mesaInfo = typeof orden.mesa === 'object' ? orden.mesa.codigo : orden.mesa;
      doc.text(`Mesa: ${mesaInfo || 'Barra/Llevar'}`, margin, y);
      y += 4;
  }
  
  y = drawLine(y);

  // 3. ENCABEZADO DE TABLA
  doc.setFont('helvetica', 'bold');
  doc.text('CANT', margin, y);
  doc.text('DESCRIPCION', margin + 12, y);
  doc.text('P.U.', pageWidth - margin - 18, y, { align: 'right' });
  doc.text('TOTAL', pageWidth - margin, y, { align: 'right' });
  y += 4;
  
  y = drawLine(y);

  // 4. LISTA DE PRODUCTOS
  doc.setFont('helvetica', 'normal');
  
  items.forEach((item) => {
    const cantidad = item.cantidad || item.quantity;
    const precio = parseFloat(item.precio || item.precio_unitario);
    const subtotalItem = cantidad * precio;
    const nombre = item.nombre || item.producto_nombre || 'Producto';

    // Cantidad
    doc.text(`${cantidad}`, margin, y);
    
    // Nombre (Con ajuste de línea si es muy largo)
    const splitTitle = doc.splitTextToSize(nombre, 35); // 35mm ancho max para nombre
    doc.text(splitTitle, margin + 12, y);
    
    // Precio Unitario
    doc.text(precio.toFixed(2), pageWidth - margin - 18, y, { align: 'right' });
    
    // Total Item
    doc.text(subtotalItem.toFixed(2), pageWidth - margin, y, { align: 'right' });

    // Ajustar Y basado en cuántas líneas ocupó el nombre
    y += (splitTitle.length * 4) + 2; 
  });

  y = drawLine(y);

  // 5. TOTALES
  const total = parseFloat(orden.total);
  const subtotal = total / 1.18;
  const igv = total - subtotal;

  doc.setFontSize(9);
  
  // Subtotal
  doc.text('Subtotal:', pageWidth - margin - 25, y, { align: 'right' });
  doc.text(subtotal.toFixed(2), pageWidth - margin, y, { align: 'right' });
  y += 5;

  // IGV
  doc.text('IGV (18%):', pageWidth - margin - 25, y, { align: 'right' });
  doc.text(igv.toFixed(2), pageWidth - margin, y, { align: 'right' });
  y += 5;

  // GRAN TOTAL
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL S/:', pageWidth - margin - 25, y, { align: 'right' });
  doc.text(total.toFixed(2), pageWidth - margin, y, { align: 'right' });
  y += 10;

  // 6. PIE DE PÁGINA
  centerText('¡Gracias por su preferencia!', y, 9, 'italic');
  y += 5;
  centerText('www.restaurantehalcon.com', y, 8);

  // 7. ABRIR PDF (Para imprimir automáticamente)
  doc.autoPrint(); 
  doc.output('dataurlnewwindow'); // Abre en nueva ventana listo para imprimir
};