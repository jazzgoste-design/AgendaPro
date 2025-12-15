import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTestUser() {
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: 'teste@exemplo.com',
    password: 'Teste123!',
    options: {
      data: {
        first_name: 'Maria',
        last_name: 'Teste',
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
    email: 'teste@exemplo.com',
    first_name: 'Maria',
    last_name: 'Teste',
    business_name: 'Salão da Maria',
    phone: '(11) 99999-8888',
    location: 'São Paulo, SP'
  });

  if (userError) console.log('Erro users:', userError.message);

  const { data: services, error: svcError } = await supabase.from('services').insert([
    { user_id: userId, name: 'Corte de Cabelo', description: 'Corte masculino ou feminino', price: 5000, duration: 30 },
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
    { user_id: userId, day_of_week: 6, start_time: '09:00', end_time: '14:00', is_active: true },
  ]);

  if (availError) console.log('Erro availability:', availError.message);
  else console.log('Disponibilidade criada');

  const { error: clientError } = await supabase.from('clients').insert([
    { user_id: userId, name: 'Ana Silva', phone: '(11) 91111-1111', email: 'ana@email.com', total_visits: 5, total_spent: 25000 },
    { user_id: userId, name: 'Carlos Santos', phone: '(11) 92222-2222', email: 'carlos@email.com', total_visits: 3, total_spent: 15000 },
    { user_id: userId, name: 'Julia Oliveira', phone: '(11) 93333-3333', email: 'julia@email.com', total_visits: 8, total_spent: 42000 },
  ]);

  if (clientError) console.log('Erro clients:', clientError.message);
  else console.log('Clientes criados');

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(dayAfter.getDate() + 2);

  const serviceId = services?.[0]?.id;

  const { error: aptError } = await supabase.from('appointments').insert([
    { 
      user_id: userId, 
      service_id: serviceId,
      client_name: 'Ana Silva', 
      client_phone: '(11) 91111-1111',
      date: tomorrow.toISOString().split('T')[0],
      time: '10:00',
      status: 'pending',
      payment_status: 'pending',
      price: 5000
    },
    { 
      user_id: userId, 
      service_id: serviceId,
      client_name: 'Carlos Santos', 
      client_phone: '(11) 92222-2222',
      date: tomorrow.toISOString().split('T')[0],
      time: '14:00',
      status: 'pending',
      payment_status: 'pending',
      price: 5000
    },
    { 
      user_id: userId, 
      service_id: serviceId,
      client_name: 'Julia Oliveira', 
      client_phone: '(11) 93333-3333',
      date: dayAfter.toISOString().split('T')[0],
      time: '11:00',
      status: 'pending',
      payment_status: 'paid',
      price: 5000
    },
  ]);

  if (aptError) console.log('Erro appointments:', aptError.message);
  else console.log('Agendamentos criados');

  console.log('\n✅ Usuário de teste criado com sucesso!');
  console.log('Email: teste@exemplo.com');
  console.log('Senha: Teste123!');
}

createTestUser().catch(console.error);
