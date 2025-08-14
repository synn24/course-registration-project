-- Create enums
CREATE TYPE user_role AS ENUM ('student', 'hod', 'staff', 'admin');
CREATE TYPE registration_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE clearance_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE course_type AS ENUM ('Compulsory', 'Elective', 'Core', 'Optional');

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table with auth.users foreign key
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  middle_name TEXT NOT NULL, 
  last_name TEXT NOT NULL,
  role user_role NOT NULL,
  matric_number TEXT UNIQUE,
  department TEXT,
  marital_status TEXT,
  gender TEXT,
  phone_number TEXT,
  nationality TEXT,
  state_of_origin TEXT,
  level INTEGER,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create departments table
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  faculty TEXT NOT NULL,
  hod_id UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create courses table
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_code TEXT NOT NULL,
  course_title TEXT NOT NULL,
  credit_units INTEGER NOT NULL,
  department_id UUID NOT NULL REFERENCES departments(id) 
  level INTEGER NOT NULL,
  semester INTEGER NOT NULL CHECK (semester IN (1, 2)), -- 1: First Semester, 2: Second Semester
  course_type course_type NOT NULL DEFAULT 'C' ,
  session TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
);

-- Create course_registrations table
CREATE TABLE course_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  session TEXT NOT NULL,
  level INTEGER NOT NULL,
  semester INTEGER NOT NULL,
  status registration_status DEFAULT 'pending',
  course_type course_type NOT NULL DEFAULT 'C' ,
  approved_by UUID REFERENCES profiles(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  feedback TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
);

-- Create clearance_departments table
CREATE TABLE clearance_departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  required_documents TEXT[] NOT NULL,
  department TEXT DEFAULT NULL,  -- department name eg Computer Science, Library, etc
  staff_id UUID REFERENCES profiles(id),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create clearance_submissions table
CREATE TABLE clearance_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  department_id UUID NOT NULL REFERENCES clearance_departments(id) ON DELETE CASCADE,
  session TEXT NOT NULL,
  documents JSONB NOT NULL,
  status clearance_status DEFAULT 'pending',
  feedback TEXT,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, department_id, session)
);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at columns
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

CREATE TRIGGER update_departments_updated_at
BEFORE UPDATE ON departments
FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

CREATE TRIGGER update_courses_updated_at
BEFORE UPDATE ON courses
FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

CREATE TRIGGER update_course_registrations_updated_at
BEFORE UPDATE ON course_registrations
FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

CREATE TRIGGER update_clearance_departments_updated_at
BEFORE UPDATE ON clearance_departments
FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

CREATE TRIGGER update_clearance_submissions_updated_at
BEFORE UPDATE ON clearance_submissions
FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name', 'student');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create profile when a new user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();

-- Insert sample data for testing

-- Sample departments
INSERT INTO departments (name, code, faculty) VALUES
('Computer Science', 'CSC', 'Science and Technology'),
('Electrical Engineering', 'EEE', 'Engineering'),
('Accounting', 'ACC', 'Business Administration');

-- Create sample users via Supabase Auth (in a real scenario)
-- For our mock data, we'll insert directly into profiles
-- In production, you would use Supabase Auth API to create users

-- Sample admin user
INSERT INTO profiles (id, email, full_name, role) VALUES
(uuid_generate_v4(), 'admin@university.edu', 'System Administrator', 'admin');

-- Get department IDs
DO $$
DECLARE
  cs_dept_id UUID;
BEGIN
  -- Get department IDs
  SELECT id INTO cs_dept_id FROM departments WHERE code = 'CSC';
  
  -- Sample HOD
  WITH hod_insert AS (
    INSERT INTO profiles (id, email, full_name, role, department) 
    VALUES (uuid_generate_v4(), 'hod@dept.edu', 'Dr. Johnson Ahmed', 'hod', 'Computer Science')
    RETURNING id
  )
  UPDATE departments SET hod_id = (SELECT id FROM hod_insert) WHERE id = cs_dept_id;

  -- Sample staff
  INSERT INTO profiles (id, email, full_name, role, department) VALUES
  (uuid_generate_v4(), 'library@staff.edu', 'Sarah Johnson', 'staff', 'Library'),
  (uuid_generate_v4(), 'bursary@staff.edu', 'Michael Okafor', 'staff', 'Bursary'),
  (uuid_generate_v4(), 'sport@staff.edu', 'David Adeyemi', 'staff', 'Sports');

  -- Sample students
  INSERT INTO profiles (id, email, full_name, role, matric_number, department, level) VALUES
  (uuid_generate_v4(), 'student@edu.ng', 'Ahmed Abiola Ahmed', 'student', '2018/1/76423CS', 'Computer Science', 400),
  (uuid_generate_v4(), 'aisha@edu.ng', 'Aisha Mohammed', 'student', '2018/1/45789CS', 'Computer Science', 400),
  (uuid_generate_v4(), 'emmanuel@edu.ng', 'Emmanuel Okonkwo', 'student', '2018/1/65432CS', 'Computer Science', 400);
END $$;

-- Sample clearance departments
INSERT INTO clearance_departments (name, description, required_documents) VALUES
('Library', 'Library clearance for final year students', ARRAY['library_card', 'borrowed_books_receipt']),
('Bursary', 'Financial clearance for outstanding payments', ARRAY['school_fees_receipt', 'departmental_dues_receipt']),
('Department', 'Academic department clearance', ARRAY['project_document', 'course_form']),
('Student Affairs', 'Student affairs clearance', ARRAY['id_card', 'hostel_clearance']),
('Security', 'Security department clearance', ARRAY['security_clearance_form']),
('Sports', 'Sports department clearance', ARRAY['sports_equipment_clearance']);

-- Sample courses
DO $$
DECLARE
  cs_dept_id UUID;
BEGIN
  -- Get department ID
  SELECT id INTO cs_dept_id FROM departments WHERE code = 'CSC';
  
  -- Insert courses
  INSERT INTO courses (course_code, course_title, credit_units, department_id, level, semester, session) VALUES
  ('CSC401', 'Software Engineering', 3, cs_dept_id, 400, 1, '2022/2023'),
  ('CSC403', 'Computer Graphics', 2, cs_dept_id, 400, 1, '2022/2023'),
  ('CSC405', 'Artificial Intelligence', 3, cs_dept_id, 400, 1, '2022/2023'),
  ('CSC407', 'Computer Networks', 3, cs_dept_id, 400, 1, '2022/2023'),
  ('CSC402', 'Project Management', 3, cs_dept_id, 400, 2, '2022/2023'),
  ('CSC404', 'Human-Computer Interaction', 2, cs_dept_id, 400, 2, '2022/2023'),
  ('CSC406', 'Machine Learning', 3, cs_dept_id, 400, 2, '2022/2023'),
  ('CSC408', 'Information Security', 3, cs_dept_id, 400, 2, '2022/2023');
END $$;

-- Sample course registrations
DO $$
DECLARE
  student_id UUID;
  course_id UUID;
BEGIN
  -- Get first student
  SELECT id INTO student_id FROM profiles WHERE email = 'student@edu.ng';
  
  -- Register for first semester courses
  FOR course_id IN SELECT id FROM courses WHERE semester = 1 AND session = '2022/2023' LOOP
    INSERT INTO course_registrations (student_id, course_id, session, semester, status)
    VALUES (student_id, course_id, '2022/2023', 1, 'approved');
  END LOOP;
  
  -- Register for second semester courses
  FOR course_id IN SELECT id FROM courses WHERE semester = 2 AND session = '2022/2023' LOOP
    INSERT INTO course_registrations (student_id, course_id, session, semester, status)
    VALUES (student_id, course_id, '2022/2023', 2, 'pending');
  END LOOP;
END $$;

-- Sample clearance submissions
DO $$
DECLARE
  student_id UUID;
  dept_id UUID;
  library_id UUID;
  bursary_id UUID;
BEGIN
  -- Get first student
  SELECT id INTO student_id FROM profiles WHERE email = 'student@edu.ng';
  
  -- Get department IDs
  SELECT id INTO dept_id FROM clearance_departments WHERE name = 'Department';
  SELECT id INTO library_id FROM clearance_departments WHERE name = 'Library';
  SELECT id INTO bursary_id FROM clearance_departments WHERE name = 'Bursary';
  
  -- Create clearance submissions
  INSERT INTO clearance_submissions (student_id, department_id, session, documents, status)
  VALUES (
    student_id, 
    dept_id, 
    '2022/2023', 
    '{"project_document": "final_project.pdf", "course_form": "course_form_2023.pdf", "project_topic": "Design & Implementation of a Web-Based System for Final Year Clearance", "supervisor": "Mr. Aliyu M.J"}', 
    'approved'
  );
  
  INSERT INTO clearance_submissions (student_id, department_id, session, documents, status)
  VALUES (
    student_id, 
    library_id, 
    '2022/2023', 
    '{"library_card": "library_card.pdf", "borrowed_books_receipt": "books_receipt.pdf"}', 
    'approved'
  );
  
  INSERT INTO clearance_submissions (student_id, department_id, session, documents, status)
  VALUES (
    student_id, 
    bursary_id, 
    '2022/2023', 
    '{"school_fees_receipt": "fees_2023.pdf", "departmental_dues_receipt": "dues_receipt.pdf"}', 
    'pending'
  );
END $$; 