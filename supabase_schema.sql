-- 1. Create the answers table
CREATE TABLE public.answers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    question_type text NOT NULL CHECK (question_type IN ('q3', 'q4')),
    content text NOT NULL,
    status text NOT NULL CHECK (status IN ('available', 'used')) DEFAULT 'available',
    used_at timestamptz NULL,
    created_at timestamptz DEFAULT now()
);

-- 2. Add an index to speed up the claim_answer function
CREATE INDEX idx_answers_available
ON public.answers (question_type, status)
WHERE status = 'available';

-- 3. Create the claim_answer RPC function
-- Uses FOR UPDATE SKIP LOCKED to ensure true concurrency safety.
CREATE OR REPLACE FUNCTION public.claim_answer(p_question_type text)
RETURNS TABLE (id uuid, question_type text, content text) 
LANGUAGE plpgsql
AS $$
DECLARE
    v_id uuid;
    v_content text;
BEGIN
    -- Select exactly one available answer of the matching type, locking the row.
    -- The SKIP LOCKED ensures we don't block if another concurrent request
    -- happened to lock the first row. We just grab the next available one.
    SELECT a.id, a.content
    INTO v_id, v_content
    FROM public.answers a
    WHERE a.question_type = p_question_type
      AND a.status = 'available'
    ORDER BY a.id
    FOR UPDATE SKIP LOCKED
    LIMIT 1;

    -- If we found an answer, update it and return it
    IF v_id IS NOT NULL THEN
        UPDATE public.answers AS a
        SET status = 'used',
            used_at = now()
        WHERE a.id = v_id;

        -- Return the selected row
        RETURN QUERY SELECT v_id, p_question_type, v_content;
    END IF;

    -- If no answer was found available, return no rows.
END;
$$;

-- 4. Create a view for remaining counts
-- This allows the frontend to easily fetch counts without aggregating every time.
CREATE OR REPLACE VIEW public.answer_stats AS
SELECT 
    question_type,
    count(*) as remaining_count
FROM public.answers
WHERE status = 'available'
GROUP BY question_type;
