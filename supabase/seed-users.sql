-- Seed Users for Testing
-- Run this in your Supabase SQL Editor after creating the tables

-- Note: You'll need to create these users through Supabase Auth first,
-- then run this script to set up their profiles

-- Example user IDs (replace with actual IDs after creating users in Supabase Auth)
-- You can create users via Supabase Dashboard > Authentication > Users > Invite Users
-- Or use the Supabase JS client to create users programmatically

-- First, create some test departments if they don't exist
INSERT INTO departments (id, name, code, faculty)
VALUES 
  ('dept-1', 'Computer Science', 'CSC', 'School of Science and Technology'),
  ('dept-2', 'Library Science', 'LIB', 'School of Information'),
  ('dept-3', 'Accounting', 'ACC', 'School of Business')
ON CONFLICT (id) DO NOTHING;

-- Sample profiles (you need to create these users in Supabase Auth first)
-- Replace the UUIDs below with actual user IDs from your Supabase Auth

-- Example: After creating users in Supabase Auth, update their profiles:
/*
-- Student Profile
UPDATE profiles 
SET 
  full_name = 'John Doe',
  role = 'student',
  matric_number = 'CSC/2020/001',
  department = 'Computer Science',
  level = 400,
  gender = 'Male',
  phone_number = '+234 801 234 5678',
  nationality = 'Nigerian',
  state_of_origin = 'Lagos'
WHERE email = 'student@edu.ng';

-- HOD Profile
UPDATE profiles 
SET 
  full_name = 'Dr. Sarah Johnson',
  role = 'hod',
  department = 'Computer Science',
  gender = 'Female',
  phone_number = '+234 802 345 6789',
  nationality = 'Nigerian',
  state_of_origin = 'Abuja'
WHERE email = 'hod@dept.edu';

-- Library Staff Profile
UPDATE profiles 
SET 
  full_name = 'Mr. James Wilson',
  role = 'staff',
  department = 'Library',
  gender = 'Male',
  phone_number = '+234 803 456 7890',
  nationality = 'Nigerian',
  state_of_origin = 'Kano'
WHERE email = 'library@staff.edu';

-- Bursary Staff Profile
UPDATE profiles 
SET 
  full_name = 'Mrs. Mary Brown',
  role = 'staff',
  department = 'Bursary',
  gender = 'Female',
  phone_number = '+234 804 567 8901',
  nationality = 'Nigerian',
  state_of_origin = 'Rivers'
WHERE email = 'bursary@staff.edu';

-- Sport Staff Profile  
UPDATE profiles 
SET 
  full_name = 'Mr. David Lee',
  role = 'staff',
  department = 'Sport',
  gender = 'Male',
  phone_number = '+234 805 678 9012',
  nationality = 'Nigerian',
  state_of_origin = 'Ogun'
WHERE email = 'sport@staff.edu';
*/

-- Sample clearance departments
INSERT INTO clearance_departments (name, description, required_documents)
VALUES 
  ('Library', 'Library clearance for borrowed books and resources', ARRAY['Library Card', 'Clearance Form']),
  ('Bursary', 'Financial clearance for fees and payments', ARRAY['Payment Receipts', 'Bank Statement']),
  ('Sport', 'Sports department clearance', ARRAY['Sports Registration', 'Equipment Return Form']),
  ('Department', 'Academic department clearance', ARRAY['Project Submission', 'Course Completion']),
  ('Student Affairs', 'Student affairs clearance', ARRAY['Hostel Clearance', 'ID Card Return'])
ON CONFLICT (name) DO NOTHING;

-- Sample courses
INSERT INTO courses (course_code, course_title, credit_units, department_id, level, semester, session, is_active)
VALUES 
  ('CSC401', 'Software Engineering', 3, 'dept-1', 400, 1, '2024/2025', true),
  ('CSC402', 'Artificial Intelligence', 3, 'dept-1', 400, 1, '2024/2025', true),
  ('CSC403', 'Computer Networks', 3, 'dept-1', 400, 1, '2024/2025', true),
  ('CSC404', 'Database Management', 3, 'dept-1', 400, 1, '2024/2025', true),
  ('CSC405', 'Web Development', 3, 'dept-1', 400, 1, '2024/2025', true),
  ('CSC411', 'Mobile Computing', 3, 'dept-1', 400, 2, '2024/2025', true),
  ('CSC412', 'Cloud Computing', 3, 'dept-1', 400, 2, '2024/2025', true),
  ('CSC413', 'Cybersecurity', 3, 'dept-1', 400, 2, '2024/2025', true),
  ('CSC414', 'Data Science', 3, 'dept-1', 400, 2, '2024/2025', true),
  ('CSC415', 'Project', 6, 'dept-1', 400, 2, '2024/2025', true)
ON CONFLICT (course_code, department_id, session, semester) DO NOTHING; 