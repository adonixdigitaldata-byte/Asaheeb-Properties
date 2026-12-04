-- ============================================================================
-- Asaheeb Properties & CRM: EOI Columns + Atomic Lead Deduplication RPC
-- Verified against Asaheeb CRM schema.sql (profiles, lead_stages,
-- lead_activities, projects FK, and trg_auto_assign_lead_round_robin).
-- Run this script in Supabase SQL Editor.
-- ============================================================================

-- 1. Add new columns to `leads` table (idempotent)
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS investment_purpose text,
  ADD COLUMN IF NOT EXISTS planning_timeline text,
  ADD COLUMN IF NOT EXISTS normalized_phone text,
  ADD COLUMN IF NOT EXISTS submission_count integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS is_priority boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS last_action_at timestamptz DEFAULT now();

-- 2. Update `leads.source` check constraint while preserving ALL existing CRM sources
DO $$
DECLARE
  v_constraint_name text;
BEGIN
  SELECT conname INTO v_constraint_name
  FROM pg_constraint
  WHERE conrelid = 'public.leads'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) ILIKE '%source%';

  IF v_constraint_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.leads DROP CONSTRAINT %I', v_constraint_name);
  END IF;
END $$;

ALTER TABLE public.leads
  ADD CONSTRAINT leads_source_check CHECK (
    source IS NULL OR source IN (
      'META_ADS',
      'TIKTOK',
      'SNAPCHAT',
      'XLSX_IMPORT',
      'WEBSITE_FORM',
      'PROPERTY_INQUIRY',
      'BROCHURE_DOWNLOAD',
      'EOI_FORM',
      'WHATSAPP',
      'PROPERTY_AI_AGENT',
      'MORTGAGE_CALCULATOR',
      'mortgage_calculator_page',
      'MANUAL',
      'REFERRAL',
      'SOCIAL_MEDIA',
      'OTHER'
    )
  );

-- 3. Phone normalizer helper + backfill for existing rows
CREATE OR REPLACE FUNCTION public.normalize_lead_phone(raw_phone text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  digits text;
BEGIN
  IF raw_phone IS NULL OR trim(raw_phone) = '' THEN
    RETURN NULL;
  END IF;

  digits := regexp_replace(raw_phone, '[^0-9]', '', 'g');
  IF digits = '' THEN
    RETURN NULL;
  END IF;

  -- Strip leading 00 international prefix if present
  IF left(digits, 2) = '00' THEN
    digits := substr(digits, 3);
  END IF;

  -- Canonicalize Saudi numbers (+9665..., 9665..., 05..., 5...) to last 9 digits
  IF (left(digits, 3) = '966' AND length(digits) >= 12)
     OR (left(digits, 2) = '05' AND length(digits) = 10)
     OR (left(digits, 1) = '5' AND length(digits) = 9) THEN
    RETURN right(digits, 9);
  END IF;

  RETURN digits;
END;
$$;

UPDATE public.leads
SET
  normalized_phone = public.normalize_lead_phone(phone),
  last_action_at = COALESCE(last_action_at, updated_at, created_at, now())
WHERE normalized_phone IS NULL AND phone IS NOT NULL;

-- 4. Indexes for fast deduplication and priority sorting
CREATE INDEX IF NOT EXISTS idx_leads_normalized_phone
  ON public.leads (normalized_phone)
  WHERE normalized_phone IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_leads_lower_email
  ON public.leads (lower(email))
  WHERE email IS NOT NULL AND trim(email) <> '';

CREATE INDEX IF NOT EXISTS idx_leads_priority_action
  ON public.leads (is_priority DESC, last_action_at DESC);

-- 5. Atomic Upsert RPC: `upsert_website_lead(payload jsonb)`
--    - Matches existing lead on `normalized_phone` OR `lower(email)`.
--    - Validates `property_id` against `public.projects(id)` to prevent FK errors.
--    - Repeat client: preserves `assigned_agent_id` (only reassigns via `public.profiles`
--      if NULL or deactivated), increments `submission_count`, sets `is_priority = true`,
--      bumps `lead_score`, enriches missing/placeholder fields, and logs to `lead_activities`
--      (storing description inside `metadata`).
--    - New client: resolves `stage_id` ('new' fallback to first sort_order), inserts with
--      `assigned_agent_id = NULL` so `trg_auto_assign_lead_round_robin` assigns an active
--      agent and `trg_log_lead_creation_activity` logs `'LEAD_CREATED'` automatically.
CREATE OR REPLACE FUNCTION public.upsert_website_lead(payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_raw_name           text := nullif(trim(payload->>'name'), '');
  v_raw_phone          text := nullif(trim(payload->>'phone'), '');
  v_raw_email          text := nullif(lower(trim(payload->>'email')), '');
  v_city               text := nullif(trim(payload->>'city'), '');
  v_raw_property_id    text := nullif(trim(payload->>'property_id'), '');
  v_property_id        text := NULL;
  v_interest           text := nullif(trim(payload->>'interest'), '');
  v_budget             text := nullif(trim(COALESCE(payload->>'budget_tier', payload->>'budget')), '');
  v_purpose            text := nullif(trim(payload->>'investment_purpose'), '');
  v_timeline           text := nullif(trim(payload->>'planning_timeline'), '');
  v_source             text := COALESCE(nullif(trim(payload->>'source'), ''), 'PROPERTY_INQUIRY');
  v_notes              text := nullif(trim(COALESCE(payload->>'notes', payload->>'message')), '');
  v_form_data          jsonb := COALESCE(payload->'form_data', '{}'::jsonb);

  v_norm_phone         text;
  v_existing           record;
  v_lead_id            uuid;
  v_stage_id           uuid;
  v_agent_id           uuid;
  v_agent_active       boolean;
  v_new_count          integer;
  v_new_score          integer;
  v_is_priority        boolean;
  v_activity_desc      text;
BEGIN
  v_norm_phone := public.normalize_lead_phone(v_raw_phone);

  -- Guard `property_id` against `public.projects(id)` FK (keep raw value in form_data if unmatched)
  IF v_raw_property_id IS NOT NULL THEN
    SELECT id INTO v_property_id
    FROM public.projects
    WHERE id = v_raw_property_id
    LIMIT 1;
  END IF;

  -- Lock matching master lead if it exists (normalized phone OR lowercase email)
  IF v_norm_phone IS NOT NULL OR v_raw_email IS NOT NULL THEN
    SELECT id, name, assigned_agent_id, submission_count, lead_score, is_priority, form_data
    INTO v_existing
    FROM public.leads
    WHERE (v_norm_phone IS NOT NULL AND normalized_phone = v_norm_phone)
       OR (v_raw_email IS NOT NULL AND lower(email) = v_raw_email)
    ORDER BY created_at ASC
    LIMIT 1
    FOR UPDATE;
  END IF;

  -- ── BRANCH A: REPEAT CLIENT FOUND ──────────────────────────────────────────
  IF v_existing.id IS NOT NULL THEN
    v_lead_id   := v_existing.id;
    v_agent_id  := v_existing.assigned_agent_id;
    v_new_count := COALESCE(v_existing.submission_count, 1) + 1;
    v_new_score := LEAST(100, COALESCE(v_existing.lead_score, 25) + 25);

    -- Check if existing assigned agent in `public.profiles` is still active & eligible
    IF v_agent_id IS NOT NULL THEN
      SELECT (is_active AND upper(role) IN ('AGENT', 'SALES_MANAGER'))
      INTO v_agent_active
      FROM public.profiles
      WHERE id = v_agent_id;
    ELSE
      v_agent_active := false;
    END IF;

    -- Only reassign if existing agent is NULL or deactivated
    IF NOT COALESCE(v_agent_active, false) THEN
      SELECT p.id INTO v_agent_id
      FROM public.profiles p
      WHERE p.is_active = true
        AND upper(p.role) IN ('AGENT', 'SALES_MANAGER')
      ORDER BY
        CASE WHEN upper(coalesce(p.work_status, 'AVAILABLE')) = 'AVAILABLE' THEN 0 ELSE 1 END ASC,
        (SELECT coalesce(max(l.created_at), '1970-01-01'::timestamptz) FROM public.leads l WHERE l.assigned_agent_id = p.id) ASC,
        (SELECT count(*) FROM public.leads l LEFT JOIN public.lead_stages s ON l.stage_id = s.id WHERE l.assigned_agent_id = p.id AND (s.key IS NULL OR s.key NOT IN ('won', 'lost'))) ASC
      LIMIT 1;
    END IF;

    UPDATE public.leads
    SET
      -- Replace generic placeholder names if a real name is now provided
      name = CASE
        WHEN (name IS NULL OR name IN ('Brochure Inquirer', 'Website Visitor', 'N/A'))
             AND v_raw_name IS NOT NULL
        THEN v_raw_name
        ELSE name
      END,
      phone              = COALESCE(phone, v_raw_phone),
      normalized_phone   = COALESCE(normalized_phone, v_norm_phone),
      email              = COALESCE(NULLIF(trim(email), ''), v_raw_email),
      city               = COALESCE(NULLIF(trim(city), ''), v_city),
      property_id        = COALESCE(v_property_id, property_id),
      interest           = COALESCE(v_interest, interest),
      budget_tier        = COALESCE(v_budget, budget_tier),
      investment_purpose = COALESCE(v_purpose, investment_purpose),
      planning_timeline  = COALESCE(v_timeline, planning_timeline),
      assigned_agent_id  = COALESCE(v_agent_id, assigned_agent_id),
      submission_count   = v_new_count,
      is_priority        = true,
      lead_score         = v_new_score,
      last_action_at     = now(),
      updated_at         = now(),
      form_data          = COALESCE(v_existing.form_data, '{}'::jsonb) || v_form_data
    WHERE id = v_lead_id;

    v_activity_desc := format(
      'Repeat Action (#%s) via %s%s%s%s',
      v_new_count,
      v_source,
      CASE WHEN v_interest IS NOT NULL THEN ' — ' || v_interest ELSE '' END,
      CASE WHEN v_purpose IS NOT NULL THEN ' | Purpose: ' || v_purpose ELSE '' END,
      CASE WHEN v_timeline IS NOT NULL THEN ' | Timeline: ' || v_timeline ELSE '' END
    );

    INSERT INTO public.lead_activities (lead_id, activity_type, performed_by, metadata)
    VALUES (
      v_lead_id,
      'REPEAT_SUBMISSION',
      NULL,
      jsonb_build_object(
        'description', v_activity_desc,
        'source', v_source,
        'submission_count', v_new_count,
        'property_id', COALESCE(v_property_id, v_raw_property_id),
        'budget_tier', v_budget,
        'investment_purpose', v_purpose,
        'planning_timeline', v_timeline,
        'notes', v_notes
      )
    );

    RETURN jsonb_build_object(
      'lead_id', v_lead_id,
      'is_repeat', true,
      'submission_count', v_new_count,
      'is_priority', true,
      'assigned_agent_id', v_agent_id
    );
  END IF;

  -- ── BRANCH B: NEW CLIENT ───────────────────────────────────────────────────
  -- Resolve required NOT NULL stage_id ('new' key first, fallback to first sort_order)
  SELECT id INTO v_stage_id
  FROM public.lead_stages
  WHERE key = 'new'
  LIMIT 1;

  IF v_stage_id IS NULL THEN
    SELECT id INTO v_stage_id
    FROM public.lead_stages
    ORDER BY sort_order ASC
    LIMIT 1;
  END IF;

  v_is_priority := (v_timeline = 'Immediately');
  v_new_score   := CASE WHEN v_is_priority THEN 50 ELSE 25 END;

  -- Insert with assigned_agent_id = NULL so `trg_auto_assign_lead_round_robin`
  -- assigns an active agent and `trg_log_lead_creation_activity` logs LEAD_CREATED.
  INSERT INTO public.leads (
    name,
    phone,
    normalized_phone,
    email,
    city,
    property_id,
    interest,
    budget_tier,
    investment_purpose,
    planning_timeline,
    source,
    stage_id,
    assigned_agent_id,
    submission_count,
    is_priority,
    lead_score,
    last_action_at,
    form_data
  )
  VALUES (
    COALESCE(v_raw_name, 'Website Visitor'),
    v_raw_phone,
    v_norm_phone,
    v_raw_email,
    v_city,
    v_property_id,
    v_interest,
    v_budget,
    v_purpose,
    v_timeline,
    v_source,
    v_stage_id,
    NULL,
    1,
    v_is_priority,
    v_new_score,
    now(),
    v_form_data
  )
  RETURNING id, assigned_agent_id INTO v_lead_id, v_agent_id;

  RETURN jsonb_build_object(
    'lead_id', v_lead_id,
    'is_repeat', false,
    'submission_count', 1,
    'is_priority', v_is_priority,
    'assigned_agent_id', v_agent_id
  );
END;
$$;

-- Allow website anon & authenticated roles to invoke the RPC safely
GRANT EXECUTE ON FUNCTION public.upsert_website_lead(jsonb) TO anon, authenticated, service_role;
