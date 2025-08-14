-- Seed data for clearance system

-- Insert clearance departments if they don't exist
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

-- Insert sample staff members for each department if they don't exist
DO $$
DECLARE
  library_staff_id UUID;
  bursary_staff_id UUID;
  sports_staff_id UUID;
  cs_staff_id UUID;
  student_affairs_staff_id UUID;
BEGIN
  -- Create library staff
  INSERT INTO profiles (first_name, last_name, email, role, is_active)
  VALUES ('John', 'Librarian', 'library@example.com', 'staff', true)
  ON CONFLICT (email) DO UPDATE SET first_name = 'John', last_name = 'Librarian'
  RETURNING id INTO library_staff_id;
  
  -- Create bursary staff
  INSERT INTO profiles (first_name, last_name, email, role, is_active)
  VALUES ('Mary', 'Accountant', 'bursary@example.com', 'staff', true)
  ON CONFLICT (email) DO UPDATE SET first_name = 'Mary', last_name = 'Accountant'
  RETURNING id INTO bursary_staff_id;
  
  -- Create sports staff
  INSERT INTO profiles (first_name, last_name, email, role, is_active)
  VALUES ('James', 'Coach', 'sports@example.com', 'staff', true)
  ON CONFLICT (email) DO UPDATE SET first_name = 'James', last_name = 'Coach'
  RETURNING id INTO sports_staff_id;
  
  -- Create CS staff
  INSERT INTO profiles (first_name, last_name, email, role, is_active)
  VALUES ('Dr. (Mrs.)', 'A.O. Balogun', 'cs@example.com', 'hod', true)
  ON CONFLICT (email) DO UPDATE SET first_name = 'Dr. (Mrs.)', last_name = 'A.O. Balogun'
  RETURNING id INTO cs_staff_id;
  
  -- Create student affairs staff
  INSERT INTO profiles (first_name, last_name, email, role, is_active)
  VALUES ('Samuel', 'Administrator', 'studentaffairs@example.com', 'staff', true)
  ON CONFLICT (email) DO UPDATE SET first_name = 'Samuel', last_name = 'Administrator'
  RETURNING id INTO student_affairs_staff_id;
  
  -- Update departments with staff IDs
  UPDATE clearance_departments SET staff_id = library_staff_id WHERE name = 'Library Department';
  UPDATE clearance_departments SET staff_id = bursary_staff_id WHERE name = 'Bursary Department';
  UPDATE clearance_departments SET staff_id = sports_staff_id WHERE name = 'Sport Department';
  UPDATE clearance_departments SET staff_id = cs_staff_id WHERE name = 'Computer Science Department';
  UPDATE clearance_departments SET staff_id = student_affairs_staff_id WHERE name = 'Student Affairs Department';
END
$$;

-- Insert sample clearance submissions for demo purposes
DO $$
DECLARE
  student_id UUID;
  library_dept_id UUID := '9f4b8d7c-6e5a-4f3b-8d2c-1e9a8f7b6c5d';
  bursary_dept_id UUID := '8e3c7d6b-5a4f-3e2d-1c0b-9a8b7c6d5e4f';
  sports_dept_id UUID := '7d2c1b0a-9f8e-7d6c-5b4a-3e2d1c0b9a8b';
  cs_dept_id UUID := '6c5b4a3e-2d1c-0b9a-8b7c-6d5e4f3a2b1c';
  student_affairs_dept_id UUID := '5b4a3e2d-1c0b-9a8b-7c6d-5e4f3a2b1c0b';
  bursary_staff_id UUID;
  sports_staff_id UUID;
  cs_staff_id UUID;
BEGIN
  -- Get a sample student
  SELECT id INTO student_id FROM profiles WHERE role = 'student' LIMIT 1;
  
  -- Get staff IDs
  SELECT staff_id INTO bursary_staff_id FROM clearance_departments WHERE id = bursary_dept_id;
  SELECT staff_id INTO sports_staff_id FROM clearance_departments WHERE id = sports_dept_id;
  SELECT staff_id INTO cs_staff_id FROM clearance_departments WHERE id = cs_dept_id;
  
  -- Only proceed if we have a student
  IF student_id IS NOT NULL THEN
    -- Bursary submission (Rejected)
    INSERT INTO clearance_submissions (
      student_id, 
      department_id, 
      session, 
      documents, 
      status, 
      feedback, 
      reviewed_by, 
      reviewed_at
    )
    VALUES (
      student_id,
      bursary_dept_id,
      '2024/2025',
      '{"document": "https://example.com/receipts/school_fees_receipt2025.pdf", "documentName": "school_fees_receipt2025.pdf", "matricNumber": "FUT/19/COM/00123"}',
      'rejected',
      'Receipt doesn''t show transaction ID.',
      bursary_staff_id,
      NOW() - INTERVAL '2 days'
    )
    ON CONFLICT (student_id, department_id, session) DO NOTHING;
    
    -- Sports submission (Pending)
    INSERT INTO clearance_submissions (
      student_id, 
      department_id, 
      session, 
      documents, 
      status
    )
    VALUES (
      student_id,
      sports_dept_id,
      '2024/2025',
      '{"document": "https://example.com/sports/Sportid.jpeg", "documentName": "Sportid.jpeg", "sportsIdNumber": "SPT2021-0031", "teamMembership": "Football"}',
      'pending'
    )
    ON CONFLICT (student_id, department_id, session) DO NOTHING;
    
    -- Computer Science submission (Approved)
    INSERT INTO clearance_submissions (
      student_id, 
      department_id, 
      session, 
      documents, 
      status, 
      feedback, 
      reviewed_by, 
      reviewed_at
    )
    VALUES (
      student_id,
      cs_dept_id,
      '2024/2025',
      '{"document": "https://example.com/projects/final_project.pdf", "documentName": "final_project.pdf", "projectTopic": "Design & Implementation of a Web-Based System for Clearance", "supervisorName": "Mr. Aliyu M.J", "finalCGPA": "4.51", "remarks": "Nill", "projectRepositoryLink": "https://github.com/student/clearance-system"}',
      'approved',
      'Project verified and approved.',
      cs_staff_id,
      NOW() - INTERVAL '5 days'
    )
    ON CONFLICT (student_id, department_id, session) DO NOTHING;
  END IF;
END
$$; 