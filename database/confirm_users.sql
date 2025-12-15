-- ==========================================
-- SOLUCIÓN COMPLETA DE AUTENTICACIÓN
-- ==========================================
-- Ejecuta todo este script en el SQL Editor de Supabase.

-- 1. CONFIRMAR USUARIOS EXISTENTES (Soluciona "Email not confirmed")
UPDATE auth.users
SET email_confirmed_at = now()
WHERE email_confirmed_at IS NULL;

-- 2. ACTUALIZAR TRIGGER PARA CONFIRMACIÓN AUTOMÁTICA (Soluciona futuros usuarios)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insertar perfil público
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    'ABOGADO' -- Rol por defecto
  );

  -- AUTO-CONFIRMAR EMAIL (Bypass verificación)
  -- Esto permite que nuevos usuarios entren sin revisar su correo
  UPDATE auth.users
  SET email_confirmed_at = now()
  WHERE id = new.id;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Reiniciar el trigger para asegurar que use la nueva función
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 3. VERIFICACIÓN (Opcional, muestra usuarios confirmados)
SELECT email, email_confirmed_at FROM auth.users;
