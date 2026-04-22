import React, { useState, useEffect } from 'react';
import echo from '../echo'; // Asegúrate de que la ruta a echo.js sea correcta

const Notificaciones = ({ setVista }) => {
  const [notificaciones, setNotificaciones] = useState([]);
  const [hayNueva, setHayNueva] = useState(false);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    // Escuchamos el canal 'condominio' definido en el Evento de Laravel
    const canal = echo.channel('condominio')
      .listen('.NuevaNotificacion', (e) => {
        console.log("Evento recibido:", e);
        setNotificaciones(prev => [e.data, ...prev]);
        setHayNueva(true);
      });

    return () => echo.leaveChannel('condominio');
  }, []);

  const manejarClickNotificacion = (tipo) => {
    setHayNueva(false);
    setAbierto(false);
    
    // Lógica de redirección por tipo
    if (tipo === 'mensaje') setVista('chat');
    if (tipo === 'multa' || tipo === 'pago') setVista('encuestas'); // O tu vista de finanzas
    if (tipo === 'asamblea') setVista('encuestas');
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button 
        onClick={() => { setAbierto(!abierto); setHayNueva(false); }}
        style={hayNueva ? styles.btnNuevo : styles.btnNormal}
      >
        🔔 {hayNueva ? '¡NUEVA!' : 'Notificaciones'}
      </button>

      {abierto && (
        <div style={styles.dropdown}>
          <h4 style={{margin: '0 0 10px 0', borderBottom: '1px solid #eee', paddingBottom: '5px'}}>Detalles</h4>
          {notificaciones.length === 0 ? (
            <p style={{ fontSize: '12px', color: '#666' }}>Sin avisos nuevos</p>
          ) : (
            notificaciones.map((n, i) => (
              <div 
                key={i} 
                onClick={() => manejarClickNotificacion(n.tipo)}
                style={styles.item}
              >
                <span style={styles.tag}>{n.tipo.toUpperCase()}</span>
                <p style={{ margin: '5px 0 0 0', fontSize: '13px' }}>{n.mensaje}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

const styles = {
  btnNormal: { padding: '10px 20px', background: '#fff', border: '1px solid #ccc', borderRadius: '5px', cursor: 'pointer' },
  btnNuevo: { 
    padding: '10px 20px', background: '#ff4b2b', color: 'white', border: 'none', borderRadius: '5px', 
    cursor: 'pointer', fontWeight: 'bold', animation: 'pulse 1.5s infinite' 
  },
  dropdown: { 
    position: 'absolute', right: 0, top: '45px', width: '260px', background: 'white', 
    padding: '15px', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', zIndex: 1000, textAlign: 'left' 
  },
  item: { padding: '10px', borderBottom: '1px solid #f0f0f0', cursor: 'pointer', borderRadius: '4px' },
  tag: { fontSize: '10px', background: '#e1f5fe', color: '#01579b', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold' }
};

export default Notificaciones;