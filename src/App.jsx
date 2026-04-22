import React, { useEffect, useRef, useState, useTransition } from 'react';
import axios from 'axios';
import echo from './echo';
import EncuestasPage from './components/EncuestasPage';

// Tu configuración de CRUD original se mantiene aquí arriba...
const ADMIN_CRUD_CONFIG = {
  departamentos: { label: 'Departamentos', fields: [{ key: 'numero', label: 'Numero', type: 'text', required: true }, { key: 'torre', label: 'Torre', type: 'text' }, { key: 'propietario', label: 'Propietario', type: 'text' }, { key: 'activo', label: 'Activo', type: 'select', options: [{ value: true, label: 'Si' }, { value: false, label: 'No' }] }] },
  personas: { label: 'Personas', fields: [{ key: 'departamento_id', label: 'Departamento ID', type: 'number', required: true }, { key: 'nombre', label: 'Nombre', type: 'text', required: true }, { key: 'telefono', label: 'Telefono', type: 'text' }, { key: 'correo', label: 'Correo', type: 'email' }, { key: 'tipo', label: 'Tipo', type: 'select', required: true, options: [{ value: 'propietario', label: 'Propietario' }, { value: 'residente', label: 'Residente' }, { value: 'visitante', label: 'Visitante' }] }] },
  carros: { label: 'Carros', fields: [{ key: 'departamento_id', label: 'Departamento ID', type: 'number', required: true }, { key: 'placa', label: 'Placa', type: 'text', required: true }, { key: 'marca', label: 'Marca', type: 'text' }, { key: 'modelo', label: 'Modelo', type: 'text' }, { key: 'color', label: 'Color', type: 'text' }] },
  'controles-acceso': { label: 'Controles', fields: [{ key: 'departamento_id', label: 'Departamento ID', type: 'number', required: true }, { key: 'tipo_movimiento', label: 'Movimiento', type: 'select', required: true, options: [{ value: 'entrada', label: 'Entrada' }, { value: 'salida', label: 'Salida' }] }, { key: 'fecha_hora', label: 'Fecha y hora', type: 'datetime-local', required: true }] },
  pagos: { label: 'Pagos', fields: [{ key: 'mensualidad_id', label: 'Periodo de pago ID', type: 'number', required: true }, { key: 'monto', label: 'Monto', type: 'number', required: true }, { key: 'fecha_pago', label: 'Fecha pago', type: 'date', required: true }] },
  gastos: { label: 'Gastos', fields: [{ key: 'concepto', label: 'Concepto', type: 'text', required: true }, { key: 'monto', label: 'Monto', type: 'number', required: true }, { key: 'fecha', label: 'Fecha', type: 'date', required: true }] },
  multas: { label: 'Multas', fields: [{ key: 'departamento_id', label: 'Departamento ID', type: 'number', required: true }, { key: 'motivo', label: 'Motivo', type: 'text', required: true }, { key: 'monto', label: 'Monto', type: 'number', required: true }, { key: 'fecha', label: 'Fecha', type: 'date', required: true }, { key: 'estatus', label: 'Estatus', type: 'select', options: [{ value: 'pendiente', label: 'Pendiente' }, { value: 'pagada', label: 'Pagada' }] }] },
  asambleas: { label: 'Asambleas', fields: [{ key: 'titulo', label: 'Titulo', type: 'text', required: true }, { key: 'detalle', label: 'Detalle', type: 'text', required: true }, { key: 'fecha_hora', label: 'Fecha y hora', type: 'datetime-local', required: true }] }
};

function App() {
  const [isPendingTransition, startTransition] = useTransition();
  const alertTimerRef = useRef(null);
  const [usuario, setUsuario] = useState(null);
  const [rol, setRol] = useState('usuario');
  const [datos, setDatos] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingRegister, setLoadingRegister] = useState(false);
  const [mostrarRegistro, setMostrarRegistro] = useState(false);
  const [registerMsg, setRegisterMsg] = useState('');
  const [registerVerifyCode, setRegisterVerifyCode] = useState('');
  const [pendingRegisterEmail, setPendingRegisterEmail] = useState('');
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [loadingRecovery, setLoadingRecovery] = useState(false);
  const [mostrarRecuperacion, setMostrarRecuperacion] = useState(false);
  const [recoveryMsg, setRecoveryMsg] = useState('');
  const [recoveryData, setRecoveryData] = useState({ email: '', code: '', password: '' });
  const [vista, setVista] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [textoMensaje, setTextoMensaje] = useState('');
  const [notificaciones, setNotificaciones] = useState([]);
  const [apiAlert, setApiAlert] = useState({ show: false, type: 'success', message: '' });
  const [loadingByAction, setLoadingByAction] = useState({});

  const setActionLoading = (action, value) => { setLoadingByAction((prev) => ({ ...prev, [action]: value })); };

  const showApiAlert = (type, message) => {
    if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
    startTransition(() => { setApiAlert({ show: true, type, message }); });
    alertTimerRef.current = setTimeout(() => { startTransition(() => { setApiAlert((prev) => ({ ...prev, show: false })); }); }, 3200);
  };

  // --- Lógica de Autenticación (Login) ---
  const login = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setActionLoading('login', true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/login", { ...datos, device_name: 'web-browser' });
      setUsuario(res.data.usuario);
      setRol(res.data.rol || 'usuario');
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      setVista('chat');
      showApiAlert('success', 'Bienvenido de nuevo.');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al iniciar sesión.');
    } finally {
      setLoading(false);
      setActionLoading('login', false);
    }
  };

  // --- Lógica de Registro ---
  const registrarUsuario = async (e) => {
    e.preventDefault();
    setLoadingRegister(true);
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/register', registerData);
      setPendingRegisterEmail(registerData.email);
      setRegisterMsg(res.data.message);
      showApiAlert('success', 'Código de verificación enviado.');
    } catch (err) {
      setRegisterMsg(err.response?.data?.message || 'Error en registro');
    } finally { setLoadingRegister(false); }
  };

  const verificarCorreoRegistro = async (e) => {
    e.preventDefault();
    setLoadingRegister(true);
    try {
      await axios.post('http://127.0.0.1:8000/api/register/verify', { email: pendingRegisterEmail, code: registerVerifyCode });
      setMostrarRegistro(false);
      showApiAlert('success', 'Cuenta verificada. Ya puedes loguearte.');
    } catch (err) { setRegisterMsg('Código inválido'); }
    finally { setLoadingRegister(false); }
  };

  // --- Lógica de Recuperación ---
  const solicitarRecuperacion = async (e) => {
    e.preventDefault();
    setLoadingRecovery(true);
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/password/forgot', { email: recoveryData.email });
      setRecoveryMsg(res.data.message);
    } catch (err) { setRecoveryMsg('Error al enviar código'); }
    finally { setLoadingRecovery(false); }
  };

  const restablecerPassword = async (e) => {
    e.preventDefault();
    setLoadingRecovery(true);
    try {
      await axios.post('http://127.0.0.1:8000/api/password/reset', recoveryData);
      setMostrarRecuperacion(false);
      showApiAlert('success', 'Contraseña actualizada.');
    } catch (err) { setRecoveryMsg('Error al restablecer'); }
    finally { setLoadingRecovery(false); }
  };

  // --- Renderizado de Vistas ---
  const renderContenido = () => {
    switch (vista) {
      case 'encuestas': return <EncuestasPage user={usuario} />;
      case 'chat': return <div style={{padding: '20px'}}><h3>💬 Chat Comunitario</h3><p>Pronto disponible...</p></div>;
      default: return <div style={{padding: '40px', textAlign: 'center'}}><h1>Bienvenido</h1><p>Selecciona una opción a la izquierda</p></div>;
    }
  };

  // VISTA DE LOGIN / REGISTRO / RECUPERACIÓN
  if (!usuario) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          {!mostrarRegistro && !mostrarRecuperacion && (
            <>
              <h2 style={styles.title}>Condominio Login</h2>
              <form onSubmit={login} style={styles.form}>
                <input type="email" placeholder="Correo" style={styles.input} onChange={e => setDatos({ ...datos, email: e.target.value })} required />
                <input type="password" placeholder="Clave" style={styles.input} onChange={e => setDatos({ ...datos, password: e.target.value })} required />
                <button type="submit" style={styles.button}>{loading ? 'Entrando...' : 'Acceder'}</button>
              </form>
              <button onClick={() => setMostrarRegistro(true)} style={styles.linkButton}>Crear cuenta</button>
              <button onClick={() => setMostrarRecuperacion(true)} style={styles.linkButton}>¿Olvidaste tu contraseña?</button>
            </>
          )}

          {mostrarRegistro && (
            <div style={styles.recoveryBox}>
              <h3>Registro de Usuario</h3>
              {!pendingRegisterEmail ? (
                <form onSubmit={registrarUsuario} style={styles.form}>
                  <input type="text" placeholder="Nombre" style={styles.input} onChange={e => setRegisterData({...registerData, name: e.target.value})} required />
                  <input type="email" placeholder="Email" style={styles.input} onChange={e => setRegisterData({...registerData, email: e.target.value})} required />
                  <input type="password" placeholder="Contraseña" style={styles.input} onChange={e => setRegisterData({...registerData, password: e.target.value})} required />
                  <input type="password" placeholder="Confirmar" style={styles.input} onChange={e => setRegisterData({...registerData, password_confirmation: e.target.value})} required />
                  <button type="submit" style={styles.buttonSecondary}>Enviar Código</button>
                </form>
              ) : (
                <form onSubmit={verificarCorreoRegistro} style={styles.form}>
                  <input type="text" placeholder="Código de 6 dígitos" style={styles.input} onChange={e => setRegisterVerifyCode(e.target.value)} required />
                  <button type="submit" style={styles.button}>Verificar</button>
                </form>
              )}
              <button onClick={() => setMostrarRegistro(false)} style={styles.linkButton}>Volver al Login</button>
              <p>{registerMsg}</p>
            </div>
          )}

          {mostrarRecuperacion && (
            <div style={styles.recoveryBox}>
              <h3>Recuperar Contraseña</h3>
              <form onSubmit={solicitarRecuperacion} style={styles.form}>
                <input type="email" placeholder="Tu Email" style={styles.input} onChange={e => setRecoveryData({...recoveryData, email: e.target.value})} required />
                <button type="submit" style={styles.buttonSecondary}>Enviar Código</button>
              </form>
              <form onSubmit={restablecerPassword} style={styles.form}>
                <input type="text" placeholder="Código" style={styles.input} onChange={e => setRecoveryData({...recoveryData, code: e.target.value})} required />
                <input type="password" placeholder="Nueva Clave" style={styles.input} onChange={e => setRecoveryData({...recoveryData, password: e.target.value})} required />
                <button type="submit" style={styles.button}>Cambiar Contraseña</button>
              </form>
              <button onClick={() => setMostrarRecuperacion(false)} style={styles.linkButton}>Volver al Login</button>
              <p>{recoveryMsg}</p>
            </div>
          )}
          {error && <p style={{color: 'red', marginTop: '10px'}}>{error}</p>}
        </div>
      </div>
    );
  }

  // VISTA PRINCIPAL (LOGUEADO)
  return (
    <div style={styles.mainLayout}>
      <nav style={styles.sidebar}>
        <h2 style={{color: 'white', padding: '0 15px'}}>UTZMG Condos</h2>
        <button onClick={() => setVista('chat')} style={styles.navButton}>💬 Chat</button>
        <button onClick={() => setVista('encuestas')} style={styles.navButton}>📊 Encuestas</button>
        {rol === 'admin' && <button onClick={() => setVista('admin-crud')} style={{...styles.navButton, background: '#4a00b0'}}>🛠️ Admin</button>}
        <button onClick={() => { setUsuario(null); setVista(null); }} style={{...styles.navButton, marginTop: 'auto', background: '#d32f2f'}}>Cerrar Sesión</button>
      </nav>
      <main style={styles.content}>{renderContenido()}</main>
      
      {/* Alerta API */}
      <div style={{ ...styles.apiAlert, ...(apiAlert.type === 'error' ? styles.apiAlertError : styles.apiAlertSuccess), ...(apiAlert.show ? styles.apiAlertVisible : styles.apiAlertHidden) }}>
        {apiAlert.message}
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f5f5f5' },
  card: { background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', width: '400px', textAlign: 'center' },
  title: { marginBottom: '25px', color: '#6200ee' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '1rem' },
  button: { padding: '12px', background: '#6200ee', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  buttonSecondary: { padding: '12px', background: '#03dac6', color: 'black', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  linkButton: { background: 'none', border: 'none', color: '#6200ee', marginTop: '10px', cursor: 'pointer', textDecoration: 'underline' },
  mainLayout: { display: 'flex', height: '100vh' },
  sidebar: { width: '220px', background: '#6200ee', display: 'flex', flexDirection: 'column', padding: '20px 10px' },
  navButton: { padding: '15px', color: 'white', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '8px', marginBottom: '10px', textAlign: 'left', cursor: 'pointer' },
  content: { flex: 1, background: '#fff', overflowY: 'auto' },
  recoveryBox: { textAlign: 'left' },
  apiAlert: { position: 'fixed', top: '20px', right: '20px', padding: '15px 25px', borderRadius: '8px', color: 'white', transition: '0.3s', zIndex: 1000 },
  apiAlertVisible: { opacity: 1, transform: 'translateY(0)' },
  apiAlertHidden: { opacity: 0, transform: 'translateY(-20px)' },
  apiAlertSuccess: { backgroundColor: '#4caf50' },
  apiAlertError: { backgroundColor: '#f44336' }
};

export default App;