import { useEffect } from 'react';
import Componente from '../components/Componente'; // El que creamos para la diapositiva 8

export default function IndexPage(){
    useEffect(() => {
        // --- ESTE ES EL PEQUEÑO DETALLE ---
        // Esto mantiene la conexión viva aunque cambies de página
        if (window.Echo) {
            window.Echo.channel('chat')
                .listen('MessageSent', (e) => {
                    console.log('Evento recibido:', e);
                    alert('¡Mensaje del chat!: ' + e.message);
                });
        }
    }, []);

    return (
        <Componente saludo="hola" nombre="DanStar">
            <li>lista</li>
            {/* Aquí puedes agregar más cosas si quieres */}
        </Componente>
    )
}