# Sistema de Rentas Municipales (SRM)

Un sistema moderno, seguro y eficiente para la gestión de ingresos municipales, construido con tecnologías de vanguardia.

## 🚀 Características Principales
- **Dashboard en Tiempo Real**: Visualización inmediata de recaudación y deudas.
- **Gestión de Contribuyentes**: Registro completo de personas naturales y jurídicas.
- **Catálogo Tributario**: Configuración flexible de impuestos y periodos (Mensual/Anual).
- **Módulo de Caja**: Procesamiento ágil de pagos con generación de recibos.
- **Reportes de Auditoría**: Historial detallado con exportación a CSV.

## 🛠️ Stack Tecnológico
- **Frontend**: React + Vite + TypeScript.
- **Estilos**: Tailwind CSS v4 + Framer Motion (Animaciones Premium).
- **Base de Datos**: Supabase (PostgreSQL).
- **Iconografía**: Lucide React.
- **Gráficas**: Recharts.

## 📦 Instalación y Desarrollo

1. **Clonar el repositorio**
   ```bash
   git clone <tu-repositorio-url>
   cd "SISTEMA DE GESTION DE RESTANTAS"
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar Variables de Entorno**
   Crea un archivo `.env.local` con tus credenciales de Supabase:
   ```env
   VITE_SUPABASE_URL=tu_url_aqui
   VITE_SUPABASE_ANON_KEY=tu_key_aqui
   ```

4. **Ejecutar en modo desarrollo**
   ```bash
   npm run dev
   ```

## 🌐 Despliegue (Producción)

### Paso 1: Subir a GitHub
1. Crea un nuevo repositorio en [GitHub](https://github.com/new).
2. Ejecuta los siguientes comandos en tu terminal:
   ```bash
   git remote add origin <URL_DE_TU_REPOSITORIO>
   git branch -M main
   git push -u origin main
   ```

### Paso 2: Publicar en Vercel
1. Ve a [Vercel](https://vercel.com) e inicia sesión con GitHub.
2. Haz clic en **"Add New"** > **"Project"**.
3. Importa tu repositorio del SRM.
4. **IMPORTANTE**: Agrega las Variables de Entorno (`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`) en la configuración de Vercel.
5. Haz clic en **"Deploy"**.

---
*Desarrollado para la modernización de la gestión pública municipal.*
