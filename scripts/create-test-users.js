// Script to create test users in Supabase
// Run with: node scripts/create-test-users.js

const { createClient } = require('@supabase/supabase-js');

// Get these from your Supabase project settings
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || 'YOUR_SERVICE_KEY'; // Use service key for admin operations

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const testUsers = [
  {
    email: 'student@edu.ng',
    password: 'Student123!',
    profile: {
      full_name: 'John Doe',
      role: 'student',
      matric_number: 'CSC/2020/001',
      department: 'Computer Science',
      level: 400,
      gender: 'Male',
      phone_number: '+234 801 234 5678',
      nationality: 'Nigerian',
      state_of_origin: 'Lagos'
    }
  },
  {
    email: 'hod@dept.edu',
    password: 'Hod123!',
    profile: {
      full_name: 'Dr. Sarah Johnson',
      role: 'hod',
      department: 'Computer Science',
      gender: 'Female',
      phone_number: '+234 802 345 6789',
      nationality: 'Nigerian',
      state_of_origin: 'Abuja'
    }
  },
  {
    email: 'library@staff.edu',
    password: 'Library123!',
    profile: {
      full_name: 'Mr. James Wilson',
      role: 'staff',
      department: 'Library',
      gender: 'Male',
      phone_number: '+234 803 456 7890',
      nationality: 'Nigerian',
      state_of_origin: 'Kano'
    }
  },
  {
    email: 'bursary@staff.edu',
    password: 'Bursary123!',
    profile: {
      full_name: 'Mrs. Mary Brown',
      role: 'staff',
      department: 'Bursary',
      gender: 'Female',
      phone_number: '+234 804 567 8901',
      nationality: 'Nigerian',
      state_of_origin: 'Rivers'
    }
  },
  {
    email: 'sport@staff.edu',
    password: 'Sport123!',
    profile: {
      full_name: 'Mr. David Lee',
      role: 'staff',
      department: 'Sport',
      gender: 'Male',
      phone_number: '+234 805 678 9012',
      nationality: 'Nigerian',
      state_of_origin: 'Ogun'
    }
  }
];

// async function createTestUsers() {
//   console.log('Creating test users...\n');

//   for (const user of testUsers) {
//     try {
//       // Create user with Supabase Auth (Admin API)
//       const { data: authData, error: authError } = await supabase.auth.admin.createUser({
//         email: user.email,
//         password: user.password,
//         email_confirm: true // Auto-confirm email
//       });

//       if (authError) {
//         console.error(`❌ Failed to create auth user ${user.email}:`, authError.message);
//         continue;
//       }

//       console.log(`✅ Created auth user: ${user.email}`);

//       // Update the user's profile
//       const { error: profileError } = await supabase
//         .from('profiles')
//         .update(user.profile)
//         .eq('id', authData.user.id);

//       if (profileError) {
//         console.error(`❌ Failed to update profile for ${user.email}:`, profileError.message);
//       } else {
//         console.log(`✅ Updated profile for: ${user.email}`);
//       }

//     } catch (error) {
//       console.error(`❌ Error creating user ${user.email}:`, error);
//     }
//   }

//   console.log('\n✨ Test users creation complete!');
//   console.log('\nYou can now login with these credentials:');
//   testUsers.forEach(user => {
//     console.log(`  ${user.profile.role.toUpperCase()}: ${user.email} / ${user.password}`);
//   });
// }

// // Run the script
// createTestUsers().catch(console.error); 