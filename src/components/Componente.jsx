import { useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { useEchoPublic } from '@laravel/echo-react';

export default function Componente({ saludo, nombre, children }) {
    // --- ESTADOS UNIDAD 2 ---
    const [valor, setValor] = useState(0);

    // --- ESTADOS UNIDAD 3 (Autenticación y Middleware) ---
    const [paso, setPaso] = useState(1); // 1:Registro, 2:Verificar, 3:Dashboard (Protegido)
    const [loading, setLoading] = useState(false);
    const [userRole, setUserRole] = useState(null); // Para Middleware de Roles
    const [userForm, setUserForm] = useState({
        name: '',
        email: '',
        password: '',
        code: ''
    });
    const [newPassword, setNewPassword] = useState('');

    // --- WEBSOCKETS (U2) ---
    useEchoPublic("chat", ".MessageSent", (data) => {
        alert("Notificación en tiempo real: " + data.text);
    });

    // --- LÓGICA DE AUTENTICACIÓN (U3) ---

    // 1. Registro (Middleware FE: Validar que los campos no estén vacíos)
    const manejarRegistro = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post('http://localhost:8000/api/register', userForm);
            alert("Código de 6 dígitos enviado por Google SMTP.");
            setPaso(2);
        } catch (error) {
            alert("Error en el registro: Servidor no disponible (Prende Laravel)");
        } finally {
            setLoading(false);
        }
    };

    // 2. Verificación de código (Middleware FE: Validar longitud de código)
    const verificarCodigo = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post('http://localhost:8000/api/verify-code', {
                email: userForm.email,
                code: userForm.code
            });
            localStorage.setItem('token', response.data.token);
            setUserRole(response.data.role || 'cliente'); // Simulamos obtención de rol
            setPaso(3);
        } catch (error) {
            alert("Código incorrecto.");
        } finally {
            setLoading(false);
        }
    };

    // 3. Cierre masivo de sesiones por dispositivo
    const cambiarPasswordYCerrarSesiones = async (e) => {
        e.preventDefault();
        setLoading(true);
        const tokenActual = localStorage.getItem('token');
        try {
            await axios.post('http://localhost:8000/api/change-password', 
                { password: newPassword },
                { headers: { 'Authorization': `Bearer ${tokenActual}` } }
            );
            localStorage.removeItem('token');
            alert("Sesiones cerradas en todos los dispositivos.");
            setPaso(1);
        } catch (error) {
            alert("Error al gestionar sesiones.");
        } finally {
            setLoading(false);
        }
    };

    // --- RENDERIZADO CON MIDDLEWARE DE VISTA ---
    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '550px', margin: 'auto' }}>
            <h1 style={{ textAlign: 'center' }}>{saludo}, {nombre}</h1>

            {/* PASO 1: REGISTRO */}
            {paso === 1 && (
                <div style={cardStyle('#2ecc71')}>
                    <h3 style={{textAlign:'center'}}>Registro de Usuario (U3)</h3>
                    <form onSubmit={manejarRegistro}>
                        <input type="text" placeholder="Nombre completo" required style={inputStyle}
                            onChange={(e) => setUserForm({...userForm, name: e.target.value})} />
                        <input type="email" placeholder="Correo Electrónico" required style={inputStyle}
                            onChange={(e) => setUserForm({...userForm, email: e.target.value})} />
                        <input type="password" placeholder="Contraseña" required style={inputStyle}
                            onChange={(e) => setUserForm({...userForm, password: e.target.value})} />
                        <button type="submit" disabled={loading} style={btnStyle}>
                            {loading ? "Enviando código..." : "Registrar y enviar código"}
                        </button>
                    </form>
                </div>
            )}

            {/* PASO 2: VERIFICACIÓN */}
            {paso === 2 && (
                <div style={cardStyle('#f1c40f')}>
                    <h3>Validación de Seguridad</h3>
                    <p>Ingresa los 6 dígitos enviados a tu correo.</p>
                    <form onSubmit={verificarCodigo}>
                        <input type="text" maxLength="6" placeholder="000000" required 
                            style={{...inputStyle, textAlign: 'center', fontSize: '22px'}}
                            onChange={(e) => setUserForm({...userForm, code: e.target.value})} />
                        <button type="submit" disabled={loading} style={btnStyle}>
                            {loading ? "Verificando..." : "Validar Código"}
                        </button>
                    </form>
                </div>
            )}

            {/* PASO 3: DASHBOARD PROTEGIDO (MIDDLEWARE FE APLICADO) */}
            {paso === 3 && (
                <div style={cardStyle('#3498db')}>
                    <h2 style={{ color: '#27ae60' }}>Acceso Autorizado ✅</h2>
                    <p><b>Rol de Usuario:</b> <span style={{textTransform:'uppercase'}}>{userRole}</span></p>
                    
                    {/* Lógica de Roles: Middleware de contenido */}
                    <div style={{background:'#f4f4f4', padding:'10px', borderRadius:'5px', marginBottom:'15px'}}>
                        {userRole === 'admin' ? 
                            <p style={{color:'blue'}}>👑 Tienes permisos de <b>Administrador</b>.</p> : 
                            <p style={{color:'orange'}}>👤 Tienes permisos de <b>Cliente</b>.</p>
                        }
                    </div>

                    <hr />
                    <h4>Gestión de Multisesiones</h4>
                    <form onSubmit={cambiarPasswordYCerrarSesiones}>
                        <input type="password" placeholder="Nueva contraseña" required style={inputStyle}
                            onChange={(e) => setNewPassword(e.target.value)} />
                        <button type="submit" disabled={loading} style={{...btnStyle, backgroundColor: '#e74c3c'}}>
                            {loading ? "Cerrando sesiones..." : "Cambiar pass y cerrar sesiones"}
                        </button>
                    </form>
                </div>
            )}

            {/* ELEMENTOS U2 */}
            <div style={{ marginTop: '30px', borderTop: '1px solid #ddd', paddingTop: '15px' }}>
                <p>Contador (Estado U2): {valor}</p>
                <button onClick={() => setValor(valor + 1)}>Sumar</button>
                <div style={{marginTop: '10px'}}>{children}</div>
            </div>
        </div>
    );
}

// --- ESTILOS RÁPIDOS ---
const cardStyle = (color) => ({
    border: `2px solid ${color}`, padding: '20px', borderRadius: '12px', marginBottom: '20px'
});
const inputStyle = {
    width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box'
};
const btnStyle = {
    width: '100%', padding: '10px', backgroundColor: '#000', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold'
};

Componente.propTypes = {
    saludo: PropTypes.string.isRequired,
    nombre: PropTypes.string.isRequired,
    children: PropTypes.node
};