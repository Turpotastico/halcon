import React, { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Search, RefreshCw, Calendar, FileText, Download } from 'lucide-react';

const EliminadosPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10)); // Fecha Hoy
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await axios.get(`http://127.0.0.1:8000/api/eliminados/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Filtramos por fecha (año-mes-día)
      const filtrados = res.data.filter(item => item.fecha_eliminacion.startsWith(fecha));
      setData(filtrados);
    } catch (error) {
      console.error("Error cargando eliminados", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // --- EXPORTAR EXCEL ---
  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Eliminados");
    XLSX.writeFile(wb, `Eliminados_${fecha}.xlsx`);
  };

  // --- EXPORTAR PDF ---
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text(`Reporte de Eliminados - ${fecha}`, 14, 15);
    doc.autoTable({
        head: [['Mozo', 'Mesa', 'Cant', 'Producto', 'P.Unid', 'Total', 'Razón', 'Usuario']],
        body: data.map(d => [
            d.mozo, d.mesa, d.cantidad, d.producto_nombre, 
            d.precio_unitario, d.total, d.motivo, d.usuario
        ]),
        startY: 20
    });
    doc.save(`Eliminados_${fecha}.pdf`);
  };

  // Filtrado Buscador
  const filteredData = data.filter(item => 
    item.producto_nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.mozo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.usuario.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.motivo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6 animate-in fade-in">
        
        {/* HEADER */}
        <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Tabla Eliminados</h1>
            
            <div className="flex flex-col md:flex-row gap-4 items-end justify-between bg-white p-4 rounded-lg shadow-sm">
                {/* FILTRO FECHA */}
                <div className="flex items-center gap-2">
                    <label className="text-sm font-bold text-gray-600">Fecha:</label>
                    <input 
                        type="date" 
                        className="border border-gray-300 rounded px-3 py-2 text-gray-700 outline-none focus:border-purple-500"
                        value={fecha}
                        onChange={(e) => setFecha(e.target.value)}
                    />
                    <button 
                        onClick={fetchData}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded flex items-center gap-2 font-bold transition-colors shadow"
                    >
                        <RefreshCw size={18}/> ACTUALIZAR
                    </button>
                </div>

                {/* BOTONES EXPORTAR */}
                <div className="flex gap-2">
                    <button onClick={exportToPDF} className="border border-red-200 text-red-600 hover:bg-red-50 px-3 py-2 rounded flex items-center gap-1 text-sm font-bold transition-colors">
                        <FileText size={16}/> PDF
                    </button>
                    <button onClick={exportToExcel} className="border border-green-200 text-green-600 hover:bg-green-50 px-3 py-2 rounded flex items-center gap-1 text-sm font-bold transition-colors">
                        <Download size={16}/> Excel
                    </button>
                </div>
            </div>
        </div>

        {/* BUSCADOR */}
        <div className="flex justify-between items-center mb-4">
            <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={18}/>
                <input 
                    type="text" 
                    placeholder="Search..." 
                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200 transition-all"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="text-sm text-gray-500">
                Mostrando <span className="font-bold">{filteredData.length}</span> registros
            </div>
        </div>

        {/* TABLA MORADA */}
        <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
            <table className="w-full text-left text-sm">
                <thead className="bg-purple-700 text-white uppercase font-bold text-xs sticky top-0">
                    <tr>
                        <th className="p-4">Mozo</th>
                        <th className="p-4 text-center">Mesa</th>
                        <th className="p-4 text-center">Cant</th>
                        <th className="p-4">Desc. Producto</th>
                        <th className="p-4 text-right">Pre.Unid</th>
                        <th className="p-4 text-right">Pre.Total</th>
                        <th className="p-4">Fecha</th>
                        <th className="p-4">Razón</th>
                        <th className="p-4">Usuario</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {loading ? (
                        <tr><td colSpan="9" className="p-10 text-center text-gray-500">Cargando datos...</td></tr>
                    ) : filteredData.length === 0 ? (
                        <tr><td colSpan="9" className="p-10 text-center text-gray-400 italic">No hay registros eliminados en esta fecha.</td></tr>
                    ) : (
                        filteredData.map((item, idx) => (
                            <tr key={idx} className="hover:bg-purple-50 transition-colors">
                                <td className="p-4 font-medium text-gray-700">{item.mozo}</td>
                                <td className="p-4 text-center font-bold text-gray-600">{item.mesa}</td>
                                <td className="p-4 text-center">{item.cantidad}</td>
                                <td className="p-4 font-bold text-gray-800">{item.producto_nombre}</td>
                                <td className="p-4 text-right font-bold text-purple-700">S/ {parseFloat(item.precio_unitario).toFixed(2)}</td>
                                <td className="p-4 text-right font-bold text-purple-700">S/ {(parseFloat(item.cantidad) * parseFloat(item.precio_unitario || 0)).toFixed(2)}</td>
                                <td className="p-4 text-xs text-gray-500">
                                    {new Date(item.fecha_eliminacion).toLocaleString('es-PE', { 
                                        day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit'
                                    })}
                                </td>
                                <td className="p-4 uppercase text-xs font-bold text-red-500">{item.motivo}</td>
                                <td className="p-4 font-bold text-gray-600">{item.usuario}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default EliminadosPage;