
CREATE TABLE public.refund_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  order_number TEXT NOT NULL,
  purchase_date DATE,
  product_name TEXT,
  size TEXT,
  color TEXT,
  quantity INTEGER,
  satisfaction TEXT,
  met_expectations TEXT,
  reason TEXT,
  reason_details TEXT,
  liked TEXT,
  disliked TEXT,
  quality_rating TEXT,
  comfort TEXT,
  matched_description TEXT,
  purchase_again TEXT,
  recommend TEXT,
  resolution_preference TEXT,
  already_shipped TEXT,
  tracking_number TEXT,
  photo_types TEXT[],
  additional_comments TEXT,
  confirm_accurate BOOLEAN DEFAULT false,
  confirm_reviewed_policy BOOLEAN DEFAULT false,
  confirm_understand BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT INSERT ON public.refund_requests TO anon, authenticated;
GRANT ALL ON public.refund_requests TO service_role;

ALTER TABLE public.refund_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit refund request"
  ON public.refund_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
