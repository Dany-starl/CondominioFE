import React, { useState, useEffect } from 'react';
import axios from 'axios';

const EncuestasPage = ({ user }) => {
    const [encuestas, setEncuestas] = useState([]);
    const [nuevoTitulo, setNuevoTitulo] = useState('');
    const [nuevaCategoria, setNuevaCategoria] = useState('');

    // Verifica si eres tú el admin por correo o por rol
    const isAdmin = user?.email === 'juan.perez.23s@utzmg.edu.mx' || user?.rol === 'admin';

    const fetchEncuestas = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/encuestas');
            setEncuestas(res.data);
        } catch (error) {
            console.error("Error al traer encuestas", error);
        }
    };

    useEffect(() => {
        fetchEncuestas();
    }, []);

    const guardarEncuesta = async () => {
        if (!nuevoTitulo || !nuevaCategoria) return alert("Llena los campos");
        try {
            await axios.post('http://localhost:8000/api/encuestas', {
                titulo: nuevoTitulo,
                categoria: nuevaCategoria
            });
            setNuevoTitulo('');
            setNuevaCategoria('');
            fetchEncuestas();
            alert("Encuesta creada");
        } catch (error) {
            alert("Error al guardar");
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            {/* PANEL DE CREACIÓN (SOLO PARA JUAN PEREZ) */}
            {isAdmin && (
                <div style={{ border: '2px solid #6200ee', padding: '15px', marginBottom: '20px', borderRadius: '10px' }}>
                    <h3>🔧 Crear Nueva Encuesta</h3>
                    <input 
                        type="text" 
                        placeholder="Nombre de la encuesta..." 
                        value={nuevoTitulo} 
                        onChange={(e) => setNuevoTitulo(e.target.value)}
                        style={{ display: 'block', margin: '10px 0', width: '100%', padding: '8px' }}
                    />
                    <input 
                        type="text" 
                        placeholder="Categoría (Mascotas, etc.)" 
                        value={nuevaCategoria} 
                        onChange={(e) => setNuevaCategoria(e.target.value)}
                        style={{ display: 'block', margin: '10px 0', width: '100%', padding: '8px' }}
                    />
                    <button onClick={guardarEncuesta} style={{ backgroundColor: '#6200ee', color: 'white' }}>
                        Guardar Encuesta
                    </button>
                </div>
            )}

            {/* LISTADO DE ENCUESTAS PARA TODOS */}
            <h3>Encuestas Disponibles</h3>
            {encuestas.map(encuesta => (
                <div key={encuesta.id} style={{ border: '1px solid #ddd', padding: '15px', margin: '10px 0', borderRadius: '8px' }}>
                    <p style={{ color: '#888', fontSize: '0.8rem' }}>{encuesta.categoria}</p>
                    <h4>{encuesta.titulo}</h4>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button style={{ backgroundColor: '#6200ee', color: 'white' }}>Sí</button>
                        <button style={{ backgroundColor: '#6200ee', color: 'white' }}>No</button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default EncuestasPage;