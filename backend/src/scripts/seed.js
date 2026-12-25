import { supabaseAdmin } from '../config/supabase.js';
import { LESSONS, VOCABULARIES } from '../data/signContent.js';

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

const servicesToSeed = [
  {
    id: "serv_1",
    department_id: "police",
    category: "FIR",
    title: "File FIR / Complaint",
    description: "ISL sign translation for filing a police complaint."
  },
  {
    id: "serv_2",
    department_id: "health",
    category: "Emergency",
    title: "Hospital Admission",
    description: "ISL guide for emergency medical assistance."
  },
  {
    id: "serv_3",
    department_id: "revenue",
    category: "Taxation",
    title: "Land Record & Tax Queries",
    description: "ISL guidance for revenue tax and property certificates."
  },
  {
    id: "serv_4",
    department_id: "transport",
    category: "Licensing",
    title: "Driving License & RC Renewal",
    description: "ISL assistance for vehicle registration and driving license."
  }
];


const seedDB = async () => {
  try {
    console.log('Fetching existing users from Supabase Auth to clean up old test accounts...');
    const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers({
      perPage: 1000
    });

    if (listError) {
      console.warn(`Warning listing users: ${listError.message}`);
    } else if (users) {
      // Only the demo accounts above, never anyone who signed up
      const demoEmails = usersToSeed.map(u => u.email);
      const testUsersToDelete = users.filter(u => demoEmails.includes(u.email));
      console.log(`Found ${testUsersToDelete.length} matching test users to prune.`);
      for (const u of testUsersToDelete) {
        await supabaseAdmin.auth.admin.deleteUser(u.id);
      }
    }

    console.log('Pruning complete. Creating fresh development users...');
    for (const u of usersToSeed) {
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: u.email,
        password: 'password123',
        email_confirm: true,
      });

      if (authError || !authUser?.user) {
        console.warn(`Auth user creation issue for ${u.email}:`, authError?.message);
        continue;
      }

      const { error: profileError } = await supabaseAdmin
        .from('profiles')
        .upsert({
          id: authUser.user.id,
          name: u.name,
          role: u.role,
          department: u.department,
        });
      if (profileError) {
        console.warn(`Profile creation issue for ${u.email}:`, profileError.message);
        continue;
      }
      console.log(`Successfully seeded user: ${u.email}`);
    }

    console.log('Seeding Services & Vocabularies in Supabase...');
    const { error: servErr } = await supabaseAdmin.from('services').upsert(servicesToSeed);
    if (servErr) console.warn('Services seed table note:', servErr.message);

    const { error: vocabErr } = await supabaseAdmin.from('vocabularies').upsert(VOCABULARIES);
    if (vocabErr) console.warn('Vocabularies seed table note:', vocabErr.message);

    console.log('Seeding Lessons in Supabase...');
    const { error: lessonErr } = await supabaseAdmin.from('lessons').upsert(LESSONS);
    if (lessonErr) console.warn('Lessons seed table note:', lessonErr.message);

    console.log('Loading the sample data shown to the demo logins...');
    const { error: demoErr } = await supabaseAdmin.rpc('load_demo_data');
    if (demoErr) console.warn('Sample data note:', demoErr.message);

    console.log('All dummy data successfully pushed to Supabase Database!');
    process.exit(0);
  } catch (error) {
    console.error(`Error during database seed execution: ${error.message}`);
    process.exit(1);
  }
};

seedDB();
