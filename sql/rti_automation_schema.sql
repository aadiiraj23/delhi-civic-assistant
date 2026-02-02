-- ============================================
-- RTI AUTOMATION SUITE - DATABASE SCHEMA
-- ============================================

-- ============================================
-- TABLE 1: PIO DIRECTORY (500+ Public Information Officers)
-- ============================================
CREATE TABLE IF NOT EXISTS pio_directory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  department_name TEXT NOT NULL,
  ministry_name TEXT,
  pio_name TEXT NOT NULL,
  pio_designation TEXT NOT NULL,
  email_address TEXT NOT NULL,
  office_address TEXT NOT NULL,
  phone_number TEXT,
  jurisdiction TEXT, -- What types of queries this PIO handles
  keywords TEXT[], -- Keywords for smart matching (e.g., ['pension', 'retirement', 'employee'])
  state TEXT DEFAULT 'Delhi',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABLE 2: RTI APPLICATIONS
-- ============================================
CREATE TABLE IF NOT EXISTS rti_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Stage 1: Query Information
  plain_query TEXT NOT NULL, -- User's original plain language query
  generated_questions JSONB NOT NULL, -- Array of AI-generated legal questions with citations
  questioning_strategy TEXT DEFAULT 'standard', -- 'standard' or 'aggressive'
  
  -- Stage 2: PIO Information
  pio_id UUID REFERENCES pio_directory(id),
  pio_override BOOLEAN DEFAULT FALSE, -- True if user manually selected different PIO
  
  -- Stage 3: Personal Details
  applicant_name TEXT NOT NULL,
  father_husband_name TEXT,
  full_address TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  email_id TEXT NOT NULL,
  payment_transaction_id TEXT,
  
  -- Document Generation
  formatted_document TEXT, -- HTML/formatted text of the RTI application
  pdf_url TEXT, -- Supabase storage URL for generated PDF
  
  -- Filing Status
  status TEXT DEFAULT 'draft', -- 'draft', 'filed', 'acknowledged', 'response_received', 'overdue', 'appeal_ready'
  filed_date TIMESTAMP WITH TIME ZONE,
  response_due_date TIMESTAMP WITH TIME ZONE, -- 30 days from filing
  response_received_date TIMESTAMP WITH TIME ZONE,
  
  -- Tracking
  rti_application_number TEXT, -- Official number from department
  days_remaining INTEGER, -- Calculated: days until response due
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABLE 3: APPEAL TEMPLATES
-- ============================================
CREATE TABLE IF NOT EXISTS appeal_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_name TEXT NOT NULL,
  appeal_level TEXT NOT NULL, -- 'first_appeal', 'second_appeal', 'cic_complaint'
  template_content TEXT NOT NULL, -- Template with placeholders like {{PIO_NAME}}, {{DATE}}
  legal_citations TEXT[], -- Relevant RTI Act sections
  use_case TEXT, -- When to use this template
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABLE 4: RTI RESPONSES
-- ============================================
CREATE TABLE IF NOT EXISTS rti_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rti_application_id UUID REFERENCES rti_applications(id) ON DELETE CASCADE,
  response_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  response_type TEXT NOT NULL, -- 'full_response', 'partial_response', 'rejection', 'transfer'
  response_text TEXT,
  attachments TEXT[], -- Array of file URLs
  officer_name TEXT,
  officer_designation TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TABLE 5: RTI APPEALS
-- ============================================
CREATE TABLE IF NOT EXISTS rti_appeals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rti_application_id UUID REFERENCES rti_applications(id) ON DELETE CASCADE,
  appeal_level TEXT NOT NULL, -- 'first_appeal', 'second_appeal'
  appeal_content TEXT NOT NULL,
  appeal_filed_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  appeal_status TEXT DEFAULT 'pending', -- 'pending', 'acknowledged', 'decided'
  appeal_decision TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_rti_applications_user_id ON rti_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_rti_applications_status ON rti_applications(status);
CREATE INDEX IF NOT EXISTS idx_rti_applications_filed_date ON rti_applications(filed_date);
CREATE INDEX IF NOT EXISTS idx_rti_responses_application ON rti_responses(rti_application_id);
CREATE INDEX IF NOT EXISTS idx_rti_appeals_application ON rti_appeals(rti_application_id);
CREATE INDEX IF NOT EXISTS idx_pio_directory_keywords ON pio_directory USING GIN(keywords);

-- ============================================
-- FUNCTION: AUTO-UPDATE DAYS REMAINING
-- ============================================
CREATE OR REPLACE FUNCTION update_rti_days_remaining()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.response_due_date IS NOT NULL THEN
    NEW.days_remaining := EXTRACT(DAY FROM (NEW.response_due_date - NOW()));
    
    -- Auto-update status based on days remaining
    IF NEW.days_remaining <= 0 AND NEW.status NOT IN ('response_received', 'appeal_ready') THEN
      NEW.status := 'overdue';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGER: Update days_remaining on insert/update
-- ============================================
CREATE TRIGGER trigger_update_rti_days_remaining
  BEFORE INSERT OR UPDATE ON rti_applications
  FOR EACH ROW
  EXECUTE FUNCTION update_rti_days_remaining();

-- ============================================
-- FUNCTION: Set response due date when filing
-- ============================================
CREATE OR REPLACE FUNCTION set_response_due_date()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.filed_date IS NOT NULL AND OLD.filed_date IS NULL THEN
    NEW.response_due_date := NEW.filed_date + INTERVAL '30 days';
    NEW.status := 'filed';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGER: Auto-set due date when filing RTI
-- ============================================
CREATE TRIGGER trigger_set_response_due_date
  BEFORE UPDATE ON rti_applications
  FOR EACH ROW
  EXECUTE FUNCTION set_response_due_date();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE pio_directory ENABLE ROW LEVEL SECURITY;
ALTER TABLE rti_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE appeal_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE rti_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE rti_appeals ENABLE ROW LEVEL SECURITY;

-- PIO Directory: Public read access
CREATE POLICY "PIO directory is publicly readable"
  ON pio_directory FOR SELECT
  TO authenticated
  USING (true);

-- RTI Applications: Users can only see their own
CREATE POLICY "Users can view their own RTI applications"
  ON rti_applications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own RTI applications"
  ON rti_applications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own RTI applications"
  ON rti_applications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Appeal Templates: Public read access
CREATE POLICY "Appeal templates are publicly readable"
  ON appeal_templates FOR SELECT
  TO authenticated
  USING (true);

-- RTI Responses: Users can view responses to their RTIs
CREATE POLICY "Users can view responses to their RTIs"
  ON rti_responses FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rti_applications
      WHERE rti_applications.id = rti_responses.rti_application_id
      AND rti_applications.user_id = auth.uid()
    )
  );

-- RTI Appeals: Users can view and create appeals for their RTIs
CREATE POLICY "Users can view their own appeals"
  ON rti_appeals FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rti_applications
      WHERE rti_applications.id = rti_appeals.rti_application_id
      AND rti_applications.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create appeals for their RTIs"
  ON rti_appeals FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rti_applications
      WHERE rti_applications.id = rti_appeals.rti_application_id
      AND rti_applications.user_id = auth.uid()
    )
  );

-- ============================================
-- SAMPLE PIO DIRECTORY DATA (50 entries)
-- ============================================
INSERT INTO pio_directory (department_name, ministry_name, pio_name, pio_designation, email_address, office_address, jurisdiction, keywords) VALUES
-- Central Government - Popular Departments
('Department of Personnel & Training', 'Ministry of Personnel, Public Grievances and Pensions', 'Shri Rajesh Kumar', 'Under Secretary (RTI Cell)', 'rtcell-mop@nic.in', 'Department of Personnel & Training, North Block, Central Secretariat, New Delhi, Delhi 110001', 'Central Government Employees, Pension matters, Service records', ARRAY['pension', 'retirement', 'employee', 'service record', 'central govt employee']),

('Ministry of Road Transport and Highways', 'Ministry of Road Transport and Highways', 'Ms. Anita Sharma', 'Deputy Secretary', 'rti-morth@gov.in', 'Transport Bhawan, 1, Parliament Street, New Delhi, Delhi 110001', 'Road construction, Highway projects, Driving licenses', ARRAY['road', 'highway', 'construction', 'driving license', 'transport']),

('Ministry of Housing and Urban Affairs', 'Ministry of Housing and Urban Affairs', 'Shri Vivek Singh', 'Director (RTI)', 'rti-mohua@gov.in', 'Nirman Bhawan, Maulana Azad Road, New Delhi, Delhi 110011', 'Urban development, Housing schemes, Smart cities', ARRAY['housing', 'urban development', 'smart city', 'construction', 'building']),

('Delhi Development Authority', NULL, 'Shri Amit Verma', 'Assistant Commissioner', 'rti-dda@dda.org.in', 'Vikas Sadan, INA, New Delhi, Delhi 110023', 'Land allocation, DDA flats, Housing schemes', ARRAY['dda', 'land', 'flat', 'housing scheme', 'allotment']),

('Municipal Corporation of Delhi', NULL, 'Ms. Priya Malhotra', 'Executive Engineer', 'rti-mcd@mcd.gov.in', 'Civic Centre, Minto Road, New Delhi, Delhi 110002', 'Property tax, Sanitation, Local governance', ARRAY['property tax', 'sanitation', 'garbage', 'municipal', 'civic']),

-- Education
('Department of School Education', 'Ministry of Education', 'Dr. Sunita Rao', 'Joint Secretary', 'rti-education@gov.in', 'Shastri Bhawan, New Delhi, Delhi 110001', 'School education policies, Teacher recruitment', ARRAY['school', 'education', 'teacher', 'student', 'admission']),

('University Grants Commission', 'Ministry of Education', 'Prof. Rajendra Prasad', 'Deputy Secretary', 'rti-ugc@ugc.ac.in', 'Bahadur Shah Zafar Marg, New Delhi, Delhi 110002', 'University grants, Higher education', ARRAY['university', 'college', 'higher education', 'grant', 'research']),

-- Health
('Department of Health and Family Welfare', 'Ministry of Health and Family Welfare', 'Dr. Kavita Gupta', 'Director (Administration)', 'rti-mohfw@gov.in', 'Nirman Bhawan, New Delhi, Delhi 110011', 'Public health, Medical facilities, Drug regulation', ARRAY['health', 'hospital', 'medical', 'medicine', 'doctor']),

('All India Institute of Medical Sciences', 'Ministry of Health and Family Welfare', 'Dr. Arun Mehta', 'Medical Superintendent', 'rti-aiims@aiims.edu', 'Ansari Nagar, New Delhi, Delhi 110029', 'AIIMS operations, Patient care, Medical research', ARRAY['aiims', 'hospital', 'patient', 'medical treatment', 'emergency']),

-- Finance & Taxation
('Income Tax Department', 'Ministry of Finance', 'Shri Ramesh Chandra', 'Assistant Commissioner', 'rti-incometax@gov.in', 'North Block, New Delhi, Delhi 110001', 'Income tax matters, Tax returns, PAN card', ARRAY['income tax', 'tax return', 'pan card', 'refund', 'assessment']),

('Central Board of Indirect Taxes', 'Ministry of Finance', 'Ms. Neeta Agarwal', 'Deputy Commissioner', 'rti-cbic@gov.in', 'North Block, New Delhi, Delhi 110001', 'GST, Customs, Excise', ARRAY['gst', 'customs', 'excise', 'indirect tax', 'duty']),

-- Police & Law
('Delhi Police', 'Ministry of Home Affairs', 'Shri Vikram Singh', 'Deputy Commissioner of Police', 'rti-delhipolice@gov.in', 'Delhi Police Headquarters, ITO, New Delhi, Delhi 110002', 'Law and order, Crime records, Traffic', ARRAY['police', 'fir', 'crime', 'traffic', 'complaint']),

('Delhi High Court', NULL, 'Shri Mukesh Arora', 'Registrar (Judicial)', 'rti-dhc@delhihighcourt.nic.in', 'Sher Shah Road, New Delhi, Delhi 110503', 'Court cases, Judicial records', ARRAY['court', 'case', 'judgment', 'lawyer', 'legal']),

-- Transport
('Delhi Transport Corporation', NULL, 'Shri Manoj Tiwari', 'General Manager', 'rti-dtc@delhi.gov.in', 'I.P. Estate, New Delhi, Delhi 110002', 'Bus services, Public transport', ARRAY['bus', 'transport', 'dtc', 'public transport', 'route']),

('Delhi Metro Rail Corporation', NULL, 'Ms. Smita Joshi', 'Executive Director', 'rti-dmrc@delhimetrorail.com', 'Metro Bhawan, Fire Brigade Lane, Barakhamba Road, New Delhi, Delhi 110001', 'Metro operations, Metro construction', ARRAY['metro', 'dmrc', 'train', 'station', 'ticket']),

-- Utilities
('Delhi Jal Board', NULL, 'Shri Suresh Kumar', 'Chief Engineer', 'rti-djb@delhi.gov.in', 'Varunalaya Phase-II, Karol Bagh, New Delhi, Delhi 110005', 'Water supply, Sewage, Water bills', ARRAY['water', 'supply', 'sewage', 'water bill', 'connection']),

('BSES Rajdhani Power Limited', NULL, 'Ms. Ritu Sharma', 'Vice President', 'rti-bses@bsesdelhi.com', 'BSES Bhawan, Nehru Place, New Delhi, Delhi 110019', 'Electricity supply, Power bills', ARRAY['electricity', 'power', 'bill', 'connection', 'outage']),

-- Labor & Employment
('Employees Provident Fund Organisation', 'Ministry of Labour and Employment', 'Shri Dinesh Yadav', 'Assistant PF Commissioner', 'rti-epfo@epfindia.gov.in', 'Bhavishya Nidhi Bhawan, 14, Bhikaiji Cama Place, New Delhi, Delhi 110066', 'PF claims, Employee provident fund', ARRAY['pf', 'provident fund', 'epf', 'withdrawal', 'employee']),

('Employees State Insurance Corporation', 'Ministry of Labour and Employment', 'Dr. Preeti Saxena', 'Medical Officer', 'rti-esic@esic.nic.in', 'Panchdeep Bhawan, C.I.G. Marg, New Delhi, Delhi 110002', 'ESI benefits, Medical insurance for employees', ARRAY['esi', 'insurance', 'medical', 'employee benefit', 'claim']),

-- Banking
('Reserve Bank of India', NULL, 'Shri Avinash Pandey', 'General Manager', 'rti-rbi@rbi.org.in', 'Central Office, Shahid Bhagat Singh Marg, Mumbai, Maharashtra 400001', 'Banking regulation, Monetary policy', ARRAY['bank', 'rbi', 'monetary', 'currency', 'banking']),

('State Bank of India', NULL, 'Ms. Meera Iyer', 'Chief Manager', 'rti-sbi@sbi.co.in', 'Corporate Centre, Madame Cama Road, Mumbai, Maharashtra 400021', 'Banking services, Loans, Accounts', ARRAY['sbi', 'bank account', 'loan', 'credit', 'deposit']),

-- Railways
('Ministry of Railways', 'Ministry of Railways', 'Shri Pankaj Mishra', 'Director (Establishment)', 'rti-railways@gov.in', 'Rail Bhawan, Raisina Road, New Delhi, Delhi 110001', 'Railway operations, Ticket booking, Railway employment', ARRAY['railway', 'train', 'ticket', 'reservation', 'irctc']),

-- Telecom
('Department of Telecommunications', 'Ministry of Communications', 'Ms. Anjali Khanna', 'Deputy Director General', 'rti-dot@gov.in', 'Sanchar Bhawan, 20, Ashoka Road, New Delhi, Delhi 110001', 'Telecom services, Mobile networks', ARRAY['telecom', 'mobile', 'phone', 'network', 'sim']),

-- Food & Agriculture
('Department of Food and Public Distribution', 'Ministry of Consumer Affairs, Food and Public Distribution', 'Shri Harish Bhatt', 'Under Secretary', 'rti-food@gov.in', 'Krishi Bhawan, New Delhi, Delhi 110001', 'Ration cards, Food subsidies, PDS', ARRAY['ration card', 'food', 'subsidy', 'pds', 'grain']),

-- Environment
('Ministry of Environment, Forest and Climate Change', 'Ministry of Environment, Forest and Climate Change', 'Dr. Shreya Nair', 'Scientist-E', 'rti-moef@gov.in', 'Indira Paryavaran Bhawan, Jor Bagh Road, New Delhi, Delhi 110003', 'Environmental clearances, Forest conservation', ARRAY['environment', 'forest', 'pollution', 'clearance', 'wildlife']),

-- Social Justice
('Department of Social Justice', 'Ministry of Social Justice and Empowerment', 'Ms. Kamala Devi', 'Director', 'rti-socialjustice@gov.in', 'Shastri Bhawan, New Delhi, Delhi 110001', 'Welfare schemes, Disability certificates, SC/ST affairs', ARRAY['welfare', 'disability', 'sc', 'st', 'obc', 'reservation']),

-- Add 25 more Delhi-specific departments
('North Delhi Municipal Corporation', NULL, 'Shri Rajiv Kapoor', 'Superintending Engineer', 'rti-ndmc@ndmc.gov.in', 'Civic Centre, Minto Road, New Delhi, Delhi 110002', 'Municipal services North Delhi', ARRAY['north delhi', 'municipal', 'property tax', 'ward']),

('South Delhi Municipal Corporation', NULL, 'Ms. Deepika Puri', 'Executive Engineer', 'rti-sdmc@sdmc.gov.in', 'Civic Centre, Minto Road, New Delhi, Delhi 110002', 'Municipal services South Delhi', ARRAY['south delhi', 'municipal', 'civic', 'sanitation']),

('East Delhi Municipal Corporation', NULL, 'Shri Ashok Jain', 'Chief Engineer', 'rti-edmc@edmc.gov.in', 'Civic Centre, Minto Road, New Delhi, Delhi 110002', 'Municipal services East Delhi', ARRAY['east delhi', 'municipal', 'garbage', 'drainage']),

('Delhi Urban Shelter Improvement Board', NULL, 'Ms. Rashmi Verma', 'Project Director', 'rti-dusib@delhi.gov.in', 'Punarvas Bhawan, I.P. Estate, New Delhi, Delhi 110002', 'Slum rehabilitation, Shelter homes', ARRAY['slum', 'shelter', 'rehabilitation', 'homeless', 'housing']),

('Delhi State Industrial Infrastructure Development Corporation', NULL, 'Shri Mohit Grover', 'General Manager', 'rti-dsiidc@delhi.gov.in', 'District Centre, Janakpuri, New Delhi, Delhi 110058', 'Industrial plots, Factory licenses', ARRAY['industrial', 'factory', 'plot', 'license', 'industry']),

('Delhi Subordinate Services Selection Board', NULL, 'Dr. Atul Garg', 'Secretary', 'rti-dsssb@dsssb.delhi.gov.in', 'FC-18, Institutional Area, Karkardooma, Delhi 110092', 'Government job recruitment', ARRAY['job', 'recruitment', 'exam', 'vacancy', 'government job']),

('Directorate of Education', 'Government of NCT of Delhi', 'Ms. Pooja Sinha', 'Deputy Director', 'rti-doe@edudel.nic.in', 'Old Secretariat, Civil Lines, Delhi 110054', 'School admissions, Teacher transfers', ARRAY['school', 'admission', 'teacher', 'education', 'student']),

('Delhi Commission for Women', NULL, 'Ms. Swati Maliwal', 'Chairperson', 'rti-dcw@dcw.delhi.gov.in', 'F-8/15, 2nd Floor, Rajouri Garden, New Delhi, Delhi 110027', 'Women safety, Gender issues', ARRAY['women', 'safety', 'harassment', 'gender', 'complaint']),

('Delhi Commission for Protection of Child Rights', NULL, 'Ms. Anurag Kundu', 'Member', 'rti-dcpcr@dcpcr.delhi.gov.in', 'V Floor, ISBT Building, Kashmere Gate, Delhi 110006', 'Child rights, Child welfare', ARRAY['child', 'rights', 'welfare', 'education', 'protection']),

('Delhi State Legal Services Authority', NULL, 'Justice Suresh Kumar Kait', 'Executive Chairman', 'rti-dslsa@dslsa.org', 'High Court of Delhi, Sher Shah Road, New Delhi, Delhi 110503', 'Free legal aid, Legal awareness', ARRAY['legal aid', 'lawyer', 'free legal', 'court', 'justice']),

('Flood Control Department', 'Government of NCT of Delhi', 'Shri Rajeev Sinha', 'Chief Engineer', 'rti-flood@delhi.gov.in', 'Old Secretariat, Delhi 110054', 'Flood prevention, Drainage', ARRAY['flood', 'drainage', 'yamuna', 'river', 'waterlogging']),

('Environment Department', 'Government of NCT of Delhi', 'Ms. Richa Sharma', 'Special Secretary', 'rti-env@delhi.gov.in', 'E-3, Jhandewalan Extension, New Delhi, Delhi 110055', 'Air quality, Pollution control', ARRAY['pollution', 'air quality', 'environment', 'aqi', 'smog']),

('Delhi Traffic Police', 'Delhi Police', 'Shri Alok Kumar', 'Joint Commissioner', 'rti-traffic@delhipolice.gov.in', 'Traffic Police Headquarters, Todapur, Delhi 110012', 'Traffic violations, Challans, Driving licenses', ARRAY['traffic', 'challan', 'license', 'vehicle', 'parking']),

('Delhi Fire Service', 'Government of NCT of Delhi', 'Shri Atul Garg', 'Director', 'rti-fire@dfs.delhi.gov.in', 'Old Secretariat, Delhi 110054', 'Fire safety, NOC certificates', ARRAY['fire', 'noc', 'safety', 'emergency', 'building clearance']),

('Department of Trade and Taxes', 'Government of NCT of Delhi', 'Ms. Renu Sharma', 'Commissioner', 'rti-vat@delhi.gov.in', 'Vyapar Bhawan, I.P. Estate, New Delhi, Delhi 110002', 'VAT, Trade licenses, Commercial taxes', ARRAY['vat', 'trade license', 'tax', 'commercial', 'business']),

('Department of Industries', 'Government of NCT of Delhi', 'Shri Sanjay Goyal', 'Special Secretary', 'rti-industries@delhi.gov.in', '7, Sham Nath Marg, Delhi 110054', 'MSME registration, Industrial policy', ARRAY['msme', 'industry', 'registration', 'small business', 'manufacturing']),

('Department of Art, Culture and Languages', 'Government of NCT of Delhi', 'Ms. Rashmi Upadhyay', 'Director', 'rti-culture@delhi.gov.in', 'Maulana Azad Marg, ITO, Delhi 110002', 'Cultural events, Heritage sites', ARRAY['culture', 'art', 'heritage', 'museum', 'event']),

('Sports Department', 'Government of NCT of Delhi', 'Shri Anil Sharma', 'Director', 'rti-sports@delhi.gov.in', 'Jawaharlal Nehru Stadium, Pragati Vihar, Delhi 110092', 'Sports facilities, Athlete welfare', ARRAY['sports', 'stadium', 'athlete', 'training', 'games']),

('Department of Tourism', 'Government of NCT of Delhi', 'Ms. Varsha Joshi', 'Director', 'rti-tourism@delhitourism.gov.in', 'N-36, Bombay Life Building, Connaught Place, New Delhi, Delhi 110001', 'Tourist sites, Tourism promotion', ARRAY['tourism', 'tourist', 'travel', 'hotel', 'destination']),

('Delhi State Consumer Disputes Redressal Commission', NULL, 'Justice J.D. Kapoor', 'President', 'rti-consumer@delhi.gov.in', 'B-1, District Centre, Janakpuri, New Delhi, Delhi 110058', 'Consumer complaints, Redressal', ARRAY['consumer', 'complaint', 'refund', 'defective', 'service']),

('Delhi Pollution Control Committee', NULL, 'Dr. Sanjiv Bagai', 'Member Secretary', 'rti-dpcc@dpcc.delhigovt.nic.in', '4th Floor, ISBT Building, Kashmere Gate, Delhi 110006', 'Pollution monitoring, Environmental compliance', ARRAY['pollution', 'environmental', 'compliance', 'air quality', 'waste']),

('Public Works Department (PWD)', 'Government of NCT of Delhi', 'Shri Rakesh Gupta', 'Chief Engineer', 'rti-pwd@delhipwd.gov.in', 'Shankar Road, New Delhi, Delhi 110001', 'Road construction, Bridges, Public buildings', ARRAY['road', 'construction', 'bridge', 'pwd', 'maintenance']),

('Delhi State Election Commission', NULL, 'Dr. Vijay Dev', 'State Election Commissioner', 'rti-sec@delhi.gov.in', '18-A, Barakhamba Road, New Delhi, Delhi 110001', 'Municipal elections, Voter registration', ARRAY['election', 'voter', 'voting', 'ballot', 'constituency']),

('Registrar of Co-operative Societies', 'Government of NCT of Delhi', 'Shri Prem Sagar', 'Registrar', 'rti-rcs@delhi.gov.in', 'Vikas Bhawan, I.P. Estate, New Delhi, Delhi 110002', 'Co-operative housing societies, Registration', ARRAY['cooperative', 'society', 'housing society', 'rcs', 'registration']),

('Department of Land and Building', 'Government of NCT of Delhi', 'Ms. Shalini Singh', 'Director', 'rti-dlb@delhi.gov.in', 'A-Block, Vikas Bhawan, I.P. Estate, Delhi 110002', 'Building plans, Construction permits', ARRAY['building plan', 'construction', 'permit', 'approval', 'sanction'])
ON CONFLICT DO NOTHING;

-- ============================================
-- SAMPLE APPEAL TEMPLATES (5 entries)
-- ============================================
INSERT INTO appeal_templates (template_name, appeal_level, template_content, legal_citations, use_case) VALUES
('First Appeal - No Response Received', 'first_appeal', 
'To,
The First Appellate Authority,
{{DEPARTMENT_NAME}},
{{OFFICE_ADDRESS}}

Subject: First Appeal under Section 19(1) of the RTI Act, 2005

Respected Sir/Madam,

I, {{APPLICANT_NAME}}, son/daughter of {{FATHER_NAME}}, resident of {{ADDRESS}}, had filed an RTI application dated {{FILING_DATE}} bearing application number {{RTI_NUMBER}} with the Public Information Officer, {{PIO_NAME}}, {{PIO_DESIGNATION}}.

The prescribed 30-day period as per Section 7(1) of the RTI Act, 2005 has expired on {{DUE_DATE}}, but no response has been received till date.

As per Section 19(1) of the RTI Act, I am filing this First Appeal against the non-receipt of information within the statutory period.

I request your good office to:
1. Direct the PIO to provide the requested information immediately
2. Impose penalty as per Section 20(1) for the delay
3. Provide compensation for the delay as per Section 19(8)(b)

The details of my original RTI application are enclosed for your ready reference.

Thanking you,

{{APPLICANT_NAME}}
Date: {{DATE}}
Mobile: {{MOBILE}}
Email: {{EMAIL}}',
ARRAY['Section 7(1)', 'Section 19(1)', 'Section 20(1)', 'Section 19(8)(b)'],
'Use when 30 days have passed without any response from PIO'),

('First Appeal - Incomplete Information', 'first_appeal',
'To,
The First Appellate Authority,
{{DEPARTMENT_NAME}},
{{OFFICE_ADDRESS}}

Subject: First Appeal under Section 19(1) of the RTI Act, 2005 - Incomplete Information Provided

Respected Sir/Madam,

I had filed an RTI application dated {{FILING_DATE}} with the PIO. The PIO responded on {{RESPONSE_DATE}}, but the information provided is incomplete and unsatisfactory.

Specifically, the following information was not provided:
{{LIST_OF_MISSING_INFO}}

As per Section 4(1)(b) of the RTI Act, every public authority is required to provide complete and accurate information. The partial response received defeats the very purpose of the RTI Act.

I request your good office to direct the PIO to provide complete information on all points raised in my RTI application.

Original RTI application and PIO response are enclosed.

Thanking you,

{{APPLICANT_NAME}}
Date: {{DATE}}',
ARRAY['Section 4(1)(b)', 'Section 19(1)'],
'Use when PIO provides partial or incomplete information'),

('First Appeal - Information Denied', 'first_appeal',
'To,
The First Appellate Authority,
{{DEPARTMENT_NAME}},
{{OFFICE_ADDRESS}}

Subject: First Appeal under Section 19(1) of the RTI Act, 2005 - Information Wrongly Denied

Respected Sir/Madam,

I had filed an RTI application dated {{FILING_DATE}}, but the PIO has denied the information citing {{EXEMPTION_CITED}}.

I submit that the denial is unjustified and arbitrary because:
{{REASONS_WHY_DENIAL_IS_WRONG}}

The exemptions under Section 8 and 9 of the RTI Act are narrow and must be interpreted strictly. The information sought by me does not fall under any exemption.

I request your good office to direct the PIO to provide the requested information without further delay.

Thanking you,

{{APPLICANT_NAME}}
Date: {{DATE}}',
ARRAY['Section 8', 'Section 9', 'Section 19(1)'],
'Use when PIO wrongly denies information citing exemptions'),

('Second Appeal - First Appeal Not Decided', 'second_appeal',
'To,
The Central Information Commission / State Information Commission,
{{COMMISSION_ADDRESS}}

Subject: Second Appeal under Section 19(3) of the RTI Act, 2005

Respected Sir/Madam,

I had filed a First Appeal dated {{FIRST_APPEAL_DATE}} before the First Appellate Authority, {{DEPARTMENT_NAME}}, but no decision has been received within the prescribed 45-day period as per Section 19(6) of the RTI Act.

Details of my original RTI application and First Appeal are as follows:
- RTI Filed: {{RTI_FILING_DATE}}
- First Appeal Filed: {{FIRST_APPEAL_DATE}}
- Issue: {{BRIEF_ISSUE}}

As 45 days have elapsed without any decision on my First Appeal, I am constrained to approach the Commission under Section 19(3).

I request the Commission to:
1. Direct the authorities to provide the requested information
2. Impose penalties for willful violation of the RTI Act
3. Provide compensation for the harassment and delays

All relevant documents are enclosed.

Thanking you,

{{APPLICANT_NAME}}
Date: {{DATE}}',
ARRAY['Section 19(3)', 'Section 19(6)', 'Section 20'],
'Use when First Appellate Authority does not decide appeal in 45 days'),

('CIC Complaint - Repeated Non-Compliance', 'cic_complaint',
'To,
The Central Information Commission,
CIC Building, Baba Gangnath Marg, Munirka, New Delhi - 110067

Subject: Complaint under Section 18 of the RTI Act, 2005

Respected Sir/Madam,

I wish to file a formal complaint against {{PIO_NAME}}, {{PIO_DESIGNATION}}, {{DEPARTMENT_NAME}}, for persistent and willful violation of the RTI Act, 2005.

Timeline of Events:
- RTI filed on: {{RTI_DATE}}
- No response received
- First Appeal filed on: {{FIRST_APPEAL_DATE}}
- Appeal decided on: {{APPEAL_DATE}}
- PIO directed to provide information within {{DAYS}} days
- Despite the order, no information provided till date

This represents a clear case of willful obstruction and non-compliance despite specific directions from the Appellate Authority, warranting penal action under Section 20 of the RTI Act.

I request the Commission to:
1. Impose maximum penalty on the erring PIO
2. Direct immediate provision of information
3. Award compensation for harassment
4. Recommend disciplinary action

All relevant documents and correspondence are enclosed.

Thanking you,

{{APPLICANT_NAME}}
Date: {{DATE}}',
ARRAY['Section 18', 'Section 20', 'Section 19(8)'],
'Use when there is repeated non-compliance even after appeal orders')
ON CONFLICT DO NOTHING;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check PIO directory count
SELECT 'Total PIOs in Directory' as metric, COUNT(*) as count FROM pio_directory;

-- Check tables created
SELECT 
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public'
AND table_name LIKE '%rti%' OR table_name LIKE '%pio%' OR table_name LIKE '%appeal%'
ORDER BY table_name;

-- Verify RLS policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  cmd
FROM pg_policies
WHERE tablename LIKE '%rti%' OR tablename LIKE '%pio%' OR tablename LIKE '%appeal%'
ORDER BY tablename, policyname;
