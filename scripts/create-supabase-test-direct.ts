import { createClient } from '@supabase/supabase-js';
import { format } from 'date-fns';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials (SUPABASE_URL, SUPABASE_ANON_KEY)');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTestData() {
  try {
    console.log('🔄 Creating test data in Supabase...\n');

    // Get users from the database (your logged in user should be there)
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, business_name')
      .limit(1);

    if (usersError) {
      console.error('❌ Error fetching users:', usersError.message);
      process.exit(1);
    }

    if (!users || users.length === 0) {
      console.error('❌ No users found in Supabase. Please make sure you logged in first.');
      process.exit(1);
    }

    const userId = users[0].id;
    const businessName = users[0].business_name;
    console.log(`✅ Using user: ${businessName} (${userId})`);

    // Get or create a service
    const { data: services, error: servicesError } = await supabase
      .from('services')
      .select('id, name')
      .eq('user_id', userId)
      .limit(1);

    if (servicesError) throw servicesError;

    let serviceId = services?.[0]?.id;
    let serviceName = services?.[0]?.name;

    if (!serviceId) {
      console.log('📝 No service found, creating one...');
      const { data: newService, error: createError } = await supabase
        .from('services')
        .insert([
          {
            user_id: userId,
            name: 'Corte de Cabelo',
            description: 'Corte profissional',
            price: 12500,
            duration: 45
          }
        ])
        .select()
        .single();

      if (createError) throw createError;
      serviceId = newService.id;
      serviceName = newService.name;
      console.log(`✅ Service created: ${newService.name}`);
    } else {
      console.log(`✅ Found existing service: ${serviceName}`);
    }

    // Create test appointment for TODAY
    const today = new Date();
    const todayStr = format(today, 'yyyy-MM-dd');
    const appointmentHour = Math.min(today.getHours() + 2, 17);
    const appointmentTime = `${String(appointmentHour).padStart(2, '0')}:00`;

    const { data: appointment, error: appointmentError } = await supabase
      .from('appointments')
      .insert([
        {
          user_id: userId,
          service_id: serviceId,
          client_name: 'João Silva (TESTE)',
          client_phone: '(11) 98765-4321',
          client_email: 'joao@teste.com',
          date: todayStr,
          time: appointmentTime,
          status: 'pending',
          payment_status: 'pending',
          price: 12500
        }
      ])
      .select()
      .single();

    if (appointmentError) throw appointmentError;

    console.log(`\n✅ Test appointment created!`);
    console.log(`   📅 Date: ${todayStr}`);
    console.log(`   ⏰ Time: ${appointmentTime}`);
    console.log(`   👤 Client: João Silva (TESTE)`);
    console.log(`   💼 Service: ${serviceName}`);
    console.log(`   💰 Price: R$ 125,00`);
    console.log(`   💳 Payment: Pendente\n`);

    console.log('🎯 Next steps:');
    console.log('   1. Go to "Meus Agendamentos" (My Appointments)');
    console.log('   2. Find the appointment for "João Silva (TESTE)"');
    console.log('   3. Click the menu (⋮) and select "Marcar como Pago"');
    console.log('   4. Watch the "Faturamento (Mês)" update on the Dashboard! 💰');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createTestData();
