-- Insert clearance departments
INSERT INTO clearance_departments (id, name, description, required_documents, department, is_active)
VALUES 
  (
    '9f4b8d7c-6e5a-4f3b-8d2c-1e9a8f7b6c5d', 
    'Library Department', 
    'Library clearance for final year students', 
    ARRAY['Library ID', 'Library clearance form'], 
    'Library',
    true
  ),
  (
    '8e3c7d6b-5a4f-3e2d-1c0b-9a8b7c6d5e4f', 
    'Bursary Department', 
    'Bursary clearance for final year students', 
    ARRAY['Payment receipts'], 
    'Bursary',
    true
  ),
  (
    '7d2c1b0a-9f8e-7d6c-5b4a-3e2d1c0b9a8b', 
    'Sport Department', 
    'Sports department clearance for final year students', 
    ARRAY['Sports ID'], 
    'Sports',
    true
  ),
  (
    '6c5b4a3e-2d1c-0b9a-8b7c-6d5e4f3a2b1c', 
    'Computer Science Department', 
    'Departmental clearance for final year students', 
    ARRAY['Project report', 'Supervisor approval'], 
    'Computer Science',
    true
  ),
  (
    '5b4a3e2d-1c0b-9a8b-7c6d-5e4f3a2b1c0b', 
    'Student Affairs Department', 
    'Student affairs clearance for final year students', 
    ARRAY['Student ID', 'Clearance form'], 
    'Student Affairs',
    true
  )
ON CONFLICT (id) DO NOTHING; 