-- =====================================================================
-- TRADELINK-B2B — réparation RLS, inscription, sécurité (2026-12-15)
--
-- Constat reproduit avant migration :
--  * anon → supplier_offers : 42501 permission denied for function get_user_status / has_role
--    (policies permissives TO public appelant des fonctions dont EXECUTE a été révoqué pour anon)
--  * authenticated → profiles : 1 seule ligne visible (soi) ; user_roles : 1 seule ligne
--  * 2 comptes approuvés sans rôle → AuthResolver les déconnecte en boucle
--  * le rôle choisi à l'inscription est ignoré (tout le monde devient buyer)
--  * un utilisateur peut s'auto-approuver (profiles.status), un fournisseur peut
--    publier sans validation (supplier_offers.status/approved), un boutique peut s'auto-approuver
--  * admin_notes lisible par anon/authenticated (REVOKE colonne inopérant car GRANT table)
--  * un acheteur ne peut pas envoyer d'image en message (policy produits réservée aux suppliers vérifiés)
--
-- Idempotente autant que possible. Exécutée via le SQL editor Cloud (rôle postgres,
-- auth.uid() nul : les garde-fous laissent passer les modifications d'administration).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Les policies qui appellent has_role / get_user_status ne s'adressent
--    qu'aux utilisateurs authentifiés (EXECUTE existe pour authenticated).
-- ---------------------------------------------------------------------
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND (
        coalesce(qual, '') ~* '(has_role|get_user_status)'
        OR coalesce(with_check, '') ~* '(has_role|get_user_status)'
      )
  LOOP
    EXECUTE format('ALTER POLICY %I ON public.%I TO authenticated', r.policyname, r.tablename);
  END LOOP;
END $$;

-- ---------------------------------------------------------------------
-- 2. Lecture publique : offres actives + approuvées + fournisseur vérifié,
--    demandes ouvertes, badges fournisseurs. Le reste est filtré par RLS.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view active verified offers" ON public.supplier_offers;
CREATE POLICY "Public can view active verified offers"
  ON public.supplier_offers FOR SELECT TO anon, authenticated
  USING (status = 'active'::offer_status AND approved = true AND public.is_verified_supplier(user_id));

DROP POLICY IF EXISTS "Public can view open requests" ON public.buyer_requests;
CREATE POLICY "Public can view open requests"
  ON public.buyer_requests FOR SELECT TO anon, authenticated
  USING (status = 'open'::request_status);

DROP POLICY IF EXISTS "Public can view supplier badges" ON public.user_roles;
CREATE POLICY "Public can view supplier badges"
  ON public.user_roles FOR SELECT TO anon, authenticated
  USING (role = 'supplier'::app_role);

-- ---------------------------------------------------------------------
-- 3. public_profiles : vue publique à colonnes limitées, exécutée avec les
--    droits de son propriétaire (postgres) pour lire les profils approuvés
--    sans exposer email / téléphone / GPS. Lecture seule pour les clients.
-- ---------------------------------------------------------------------
ALTER VIEW public.public_profiles SET (security_invoker = false);
REVOKE ALL ON public.public_profiles FROM anon, authenticated;
GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- ---------------------------------------------------------------------
-- 4. admin_notes : 0 valeur en base, 0 usage dans le code. La colonne
--    restait lisible malgré le REVOKE (privilège de table). On la supprime.
-- ---------------------------------------------------------------------
ALTER TABLE public.supplier_offers DROP COLUMN IF EXISTS admin_notes;
ALTER TABLE public.shops DROP COLUMN IF EXISTS admin_notes;

-- ---------------------------------------------------------------------
-- 5. Inscription : le rôle demandé (buyer ou supplier uniquement), le
--    téléphone et le pays arrivent par les métadonnées auth (écrites par
--    le client) et sont enregistrés par le trigger serveur. Aucun rôle
--    privilégié ne peut être choisi par le client.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  requested text;
  new_role public.app_role;
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, country)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), 'New User'),
    NEW.email,
    NULLIF(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'country', ''), 'Bénin')
  )
  ON CONFLICT (id) DO NOTHING;

  requested := lower(COALESCE(NEW.raw_user_meta_data->>'requested_role', 'buyer'));
  new_role := CASE WHEN requested = 'supplier' THEN 'supplier'::public.app_role ELSE 'buyer'::public.app_role END;

  INSERT INTO public.user_roles (user_id, role, verified)
  VALUES (NEW.id, new_role, false)
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$function$;

-- ---------------------------------------------------------------------
-- 6. Réparation des 2 comptes approuvés sans rôle (inscrits le 2026-05-04,
--    dernière connexion le 2026-05-24). Rôle non privilégié par défaut ;
--    l'admin pourra les promouvoir fournisseur depuis l'interface.
-- ---------------------------------------------------------------------
INSERT INTO public.user_roles (user_id, role, verified)
SELECT p.id, 'buyer'::public.app_role, false
FROM public.profiles p
WHERE p.email IN ('b.freedom.entreprises@gmail.com', 'balthazarofficielebang@gmail.com')
  AND NOT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = p.id)
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------
-- 7. Garde-fous anti auto-promotion.
--    auth.uid() est nul pour le SQL editor / service_role → laisse passer.
--    Un administrateur (has_role admin) passe aussi.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_profile_privileged_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.status := 'pending';
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'Le statut du compte ne peut être modifié que par un administrateur.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_profile_privileged_columns ON public.profiles;
CREATE TRIGGER guard_profile_privileged_columns
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_privileged_columns();

CREATE OR REPLACE FUNCTION public.guard_supplier_offer_privileged_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.status := 'inactive';
    NEW.approved := false;
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status OR NEW.approved IS DISTINCT FROM OLD.approved THEN
    RAISE EXCEPTION 'La publication d''une offre est réservée à l''administrateur.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_supplier_offer_privileged_columns ON public.supplier_offers;
CREATE TRIGGER guard_supplier_offer_privileged_columns
  BEFORE INSERT OR UPDATE ON public.supplier_offers
  FOR EACH ROW EXECUTE FUNCTION public.guard_supplier_offer_privileged_columns();

CREATE OR REPLACE FUNCTION public.guard_shop_privileged_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.status := 'pending';
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'Le statut d''une boutique est réservé à l''administrateur.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_shop_privileged_columns ON public.shops;
CREATE TRIGGER guard_shop_privileged_columns
  BEFORE INSERT OR UPDATE ON public.shops
  FOR EACH ROW EXECUTE FUNCTION public.guard_shop_privileged_columns();

-- ---------------------------------------------------------------------
-- 8. Images dans les messages : l'acheteur (ou tout authentifié) peut
--    déposer une image dans products/messages/<son uuid>/… .
--    Le dossier par utilisateur empêche d'écraser les fichiers d'autrui.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Verified suppliers can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload own images" ON storage.objects;
CREATE POLICY "Authenticated users can upload own images"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'products'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR (
        (storage.foldername(name))[1] = 'messages'
        AND (storage.foldername(name))[2] = auth.uid()::text
      )
    )
  );

DROP POLICY IF EXISTS "Users can delete own message images" ON storage.objects;
CREATE POLICY "Users can delete own message images"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'products'
    AND (storage.foldername(name))[1] = 'messages'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

-- ---------------------------------------------------------------------
-- 9. Notifications réelles (la page et le badge étaient des données factices).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.notify_new_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, message, channel, status)
  VALUES (
    NEW.receiver_id,
    'Nouveau message',
    left(COALESCE(NEW.message_text, 'Vous avez reçu un message.'), 200),
    'inapp',
    'sent'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS notify_new_message ON public.messages;
CREATE TRIGGER notify_new_message
  AFTER INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.notify_new_message();

CREATE OR REPLACE FUNCTION public.notify_account_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status = 'approved' THEN
    INSERT INTO public.notifications (user_id, title, message, channel, status)
    VALUES (NEW.id, 'Compte approuvé', 'Votre compte TRADELINK a été approuvé. Vous pouvez maintenant utiliser la plateforme.', 'inapp', 'sent');
  ELSIF NEW.status IS DISTINCT FROM OLD.status AND NEW.status = 'blocked' THEN
    INSERT INTO public.notifications (user_id, title, message, channel, status)
    VALUES (NEW.id, 'Compte bloqué', 'Votre compte TRADELINK a été bloqué. Contactez l''administration pour plus d''informations.', 'inapp', 'sent');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS notify_account_status_change ON public.profiles;
CREATE TRIGGER notify_account_status_change
  AFTER UPDATE OF status ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.notify_account_status_change();

CREATE OR REPLACE FUNCTION public.notify_supplier_verified_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role = 'supplier' AND NEW.verified IS DISTINCT FROM OLD.verified THEN
    INSERT INTO public.notifications (user_id, title, message, channel, status)
    VALUES (
      NEW.user_id,
      CASE WHEN NEW.verified THEN 'Fournisseur vérifié' ELSE 'Vérification retirée' END,
      CASE WHEN NEW.verified THEN 'Votre compte fournisseur a été vérifié. Votre boutique et vos offres peuvent être publiées.'
           ELSE 'Votre vérification fournisseur a été retirée. Contactez l''administration.' END,
      'inapp',
      'sent'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS notify_supplier_verified_change ON public.user_roles;
CREATE TRIGGER notify_supplier_verified_change
  AFTER UPDATE OF verified ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.notify_supplier_verified_change();

-- ---------------------------------------------------------------------
-- 10. Compteur de vues des boutiques (affiché dans Ma Boutique, jamais incrémenté).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.increment_shop_view(p_slug text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.shops
     SET views_count = COALESCE(views_count, 0) + 1
   WHERE slug = p_slug AND status = 'approved';
$$;

REVOKE ALL ON FUNCTION public.increment_shop_view(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_shop_view(text) TO anon, authenticated;

-- ---------------------------------------------------------------------
-- 11. Privilèges : anon n'écrit rien ; personne ne tronque via l'API.
-- ---------------------------------------------------------------------
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM authenticated;
GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- Fonctions de trigger : exécution non nécessaire via l'API.
REVOKE ALL ON FUNCTION public.guard_profile_privileged_columns() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_supplier_offer_privileged_columns() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_shop_privileged_columns() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_new_message() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_account_status_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_supplier_verified_change() FROM PUBLIC, anon, authenticated;

-- Recharger le cache de schéma PostgREST (nouvelles colonnes/policies).
NOTIFY pgrst, 'reload schema';
