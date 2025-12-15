import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTestUser1() {
  const email = 'maria.salao@exemplo.com';
  const password = 'Maria123!';

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: 'Maria',
        last_name: 'Santos',
      }
    }
  });

  if (authError) {
    console.log('Erro ao criar usuário auth:', authError.message);
    return;
  }

  const userId = authData.user?.id;
  console.log('Usuário criado com ID:', userId);

  if (!userId) return;

  const { error: userError } = await supabase.from('users').insert({
    id: userId,
    email,
    first_name: 'Maria',
    last_name: 'Santos',
    business_name: 'Salão Beleza da Maria',
    phone: '(11) 97777-6666',
    location: 'São Paulo, SP'
  });

  if (userError) console.log('Erro users:', userError.message);

  const { data: services, error: svcError } = await supabase.from('services').insert([
    { user_id: userId, name: 'Corte Feminino', description: 'Corte e escova', price: 8000, duration: 60 },
    { user_id: userId, name: 'Coloração', description: 'Tintura completa', price: 15000, duration: 120 },
    { user_id: userId, name: 'Manicure', description: 'Unhas das mãos', price: 3500, duration: 45 },
  ]).select();

  if (svcError) console.log('Erro services:', svcError.message);
  else console.log('Serviços criados:', services?.length);

  const { error: availError } = await supabase.from('availability').insert([
    { user_id: userId, day_of_week: 1, start_time: '09:00', end_time: '18:00', is_active: true },
    { user_id: userId, day_of_week: 2, start_time: '09:00', end_time: '18:00', is_active: true },
    { user_id: userId, day_of_week: 3, start_time: '09:00', end_time: '18:00', is_active: true },
    { user_id: userId, day_of_week: 4, start_time: '09:00', end_time: '18:00', is_active: true },
    { user_id: userId, day_of_week: 5, start_time: '09:00', end_time: '18:00', is_active: true },
  ]);

  if (availError) console.log('Erro availability:', availError.message);
  else console.log('Disponibilidade criada');

  const { error: clientError } = await supabase.from('clients').insert([
    { user_id: userId, name: 'Fernanda Lima', phone: '(11) 98888-1111', email: 'fernanda@email.com', total_visits: 2, total_spent: 16000 },
    { user_id: userId, name: 'Patricia Souza', phone: '(11) 98888-2222', email: 'patricia@email.com', total_visits: 1, total_spent: 3500 },
  ]);

  if (clientError) console.log('Erro clients:', clientError.message);
  else console.log('Clientes criados');

  const today = new Date();
  const dates: string[] = [];
  for (let i = -2; i <= 3; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }

  const serviceIds = services?.map(s => s.id) || [];

  const appointments = [
    { user_id: userId, service_id: serviceIds[0], client_name: 'Fernanda Lima', client_phone: '(11) 98888-1111', date: dates[0], time: '10:00', status: 'completed', payment_status: 'paid', price: 8000 },
    { user_id: userId, service_id: serviceIds[2], client_name: 'Patricia Souza', client_phone: '(11) 98888-2222', date: dates[1], time: '14:00', status: 'completed', payment_status: 'paid', price: 3500 },
    { user_id: userId, service_id: serviceIds[1], client_name: 'Fernanda Lima', client_phone: '(11) 98888-1111', date: dates[3], time: '09:00', status: 'pending', payment_status: 'pending', price: 15000 },
  ];

  const { error: aptError } = await supabase.from('appointments').insert(appointments);

  if (aptError) console.log('Erro appointments:', aptError.message);
  else console.log('Agendamentos criados:', appointments.length);

  console.log('\n✅ Primeiro usuário de teste criado com sucesso!');
  console.log('📧 Email: ' + email);
  console.log('🔑 Senha: ' + password);
  console.log('\n📊 Dados criados:');
  console.log('   - 3 serviços (Salão de Beleza)');
  console.log('   - 2 clientes');
  console.log('   - 3 agendamentos (2 completos, 1 pendente)');
  console.log('   - Receita: R$ 115,00 em agendamentos pagos');
}

createTestUser1().catch(console.error);
