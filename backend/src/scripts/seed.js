import { supabaseAdmin } from '../config/supabase.js';

const usersToSeed = [
  {
    name: 'Admin Officer',
    email: 'admin@godsign.gov.in',
    role: 'admin',
    department: null,
  },
  {
    name: 'Ravi Kumar',
    email: 'police@godsign.gov.in',
    role: 'operator',
    department: 'police',
  },
  {
    name: 'Dr. Sunita Sharma',
    email: 'health@godsign.gov.in',
    role: 'operator',
    department: 'health',
  },
  {
    name: 'Rajesh Patel',
    email: 'revenue@godsign.gov.in',
    role: 'operator',
    department: 'revenue',
  },
  {
    name: 'Vikram Singh',
    email: 'transport@godsign.gov.in',
    role: 'operator',
    department: 'transport',
  },
  {
    name: 'Aarav Mehta',
    email: 'citizen@godsign.gov.in',
    role: 'citizen',
    department: null,
  },
];

const seedDB = async () => {
  try {
    console.log('Fetching existing users from Supabase Auth to clean up old test accounts...');
    // We fetch a list of users to find those matching our domain
    const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers({
      perPage: 100
    });

    if (listError) {
      throw new Error(`Failed to list users: ${listError.message}`);
    }

    // Delete existing godsign.gov.in test accounts
    const testUsersToDelete = users.filter(u => u.email && u.email.endsWith('@godsign.gov.in'));
    console.log(`Found ${testUsersToDelete.length} matching test users to prune.`);
    for (const u of testUsersToDelete) {
      console.log(`Deleting user: ${u.email}...`);
      // Deleting the auth user will automatically cascade delete the profile record in public.profiles due to the reference constraint
      const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(u.id);
      if (deleteError) {
        console.error(`Failed to delete user ${u.email}: ${deleteError.message}`);
      }
    }

    console.log('Pruning complete. Creating fresh development users...');

    for (const u of usersToSeed) {
      console.log(`Creating auth account: ${u.email}...`);
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: u.email,
        password: 'password123',
        email_confirm: true,
      });

      if (authError || !authUser?.user) {
        console.error(`Error creating auth user ${u.email}:`, authError?.message);
        continue;
      }

      console.log(`Creating database profile for: ${u.name}...`);
      const { error: profileError } = await supabaseAdmin
        .from('profiles')
        .insert({
          id: authUser.user.id,
          name: u.name,
          role: u.role,
          department: u.department,
        });

      if (profileError) {
        console.error(`Error inserting profile for ${u.email}:`, profileError.message);
      } else {
        console.log(`Successfully seeded: ${u.email}`);
      }
    }

    console.log('Database seeding process finished.');
    process.exit(0);
  } catch (error) {
    console.error(`Error during database seed execution: ${error.message}`);
    process.exit(1);
  }
};

seedDB();
