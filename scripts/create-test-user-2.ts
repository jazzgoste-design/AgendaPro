import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTestUser2() {
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: 'teste2@exemplo.com',
    password: 'Teste456!',
    options: {
      data: {
        first_name: 'João',
        last_name: 'Silva',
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
    email: 'teste2@exemplo.com',
    first_name: 'João',
    last_name: 'Silva',
    business_name: 'Barbearia do João',
    phone: '(21) 98888-7777',
    location: 'Rio de Janeiro, RJ'
  });

  if (userError) console.log('Erro users:', userError.message);

  const { data: services, error: svcError } = await supabase.from('services').insert([
    { user_id: userId, name: 'Barba Completa', description: 'Aparar e modelar barba', price: 4000, duration: 30 },
    { user_id: userId, name: 'Corte Degradê', description: 'Corte estilo degradê', price: 6000, duration: 45 },
    { user_id: userId, name: 'Combo Corte + Barba', description: 'Corte e barba completos', price: 8500, duration: 60 },
    { user_id: userId, name: 'Hidratação', description: 'Tratamento capilar', price: 7000, duration: 40 },
  ]).select();

  if (svcError) console.log('Erro services:', svcError.message);
  else console.log('Serviços criados:', services?.length);

  const { error: availError } = await supabase.from('availability').insert([
    { user_id: userId, day_of_week: 1, start_time: '08:00', end_time: '20:00', is_active: true },
    { user_id: userId, day_of_week: 2, start_time: '08:00', end_time: '20:00', is_active: true },
    { user_id: userId, day_of_week: 3, start_time: '08:00', end_time: '20:00', is_active: true },
    { user_id: userId, day_of_week: 4, start_time: '08:00', end_time: '20:00', is_active: true },
    { user_id: userId, day_of_week: 5, start_time: '08:00', end_time: '20:00', is_active: true },
    { user_id: userId, day_of_week: 6, start_time: '10:00', end_time: '16:00', is_active: true },
  ]);

  if (availError) console.log('Erro availability:', availError.message);
  else console.log('Disponibilidade criada');

  const { error: clientError } = await supabase.from('clients').insert([
    { user_id: userId, name: 'Pedro Almeida', phone: '(21) 91111-2222', email: 'pedro@email.com', total_visits: 12, total_spent: 72000 },
    { user_id: userId, name: 'Lucas Ferreira', phone: '(21) 92222-3333', email: 'lucas@email.com', total_visits: 7, total_spent: 42000 },
    { user_id: userId, name: 'Rafael Costa', phone: '(21) 93333-4444', email: 'rafael@email.com', total_visits: 15, total_spent: 90000 },
    { user_id: userId, name: 'Bruno Lima', phone: '(21) 94444-5555', email: 'bruno@email.com', total_visits: 4, total_spent: 24000 },
    { user_id: userId, name: 'Felipe Santos', phone: '(21) 95555-6666', email: 'felipe@email.com', total_visits: 9, total_spent: 54000 },
  ]);

  if (clientError) console.log('Erro clients:', clientError.message);
  else console.log('Clientes criados');

  const today = new Date();
  const dates: string[] = [];
  for (let i = -5; i <= 5; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }

  const serviceIds = services?.map(s => s.id) || [];

  const appointments = [
    { user_id: userId, service_id: serviceIds[0], client_name: 'Pedro Almeida', client_phone: '(21) 91111-2222', date: dates[0], time: '09:00', status: 'completed', payment_status: 'paid', price: 4000 },
    { user_id: userId, service_id: serviceIds[1], client_name: 'Lucas Ferreira', client_phone: '(21) 92222-3333', date: dates[1], time: '10:00', status: 'completed', payment_status: 'paid', price: 6000 },
    { user_id: userId, service_id: serviceIds[2], client_name: 'Rafael Costa', client_phone: '(21) 93333-4444', date: dates[2], time: '11:00', status: 'completed', payment_status: 'paid', price: 8500 },
    { user_id: userId, service_id: serviceIds[0], client_name: 'Bruno Lima', client_phone: '(21) 94444-5555', date: dates[3], time: '14:00', status: 'completed', payment_status: 'paid', price: 4000 },
    { user_id: userId, service_id: serviceIds[1], client_name: 'Felipe Santos', client_phone: '(21) 95555-6666', date: dates[4], time: '15:00', status: 'completed', payment_status: 'paid', price: 6000 },
    { user_id: userId, service_id: serviceIds[2], client_name: 'Pedro Almeida', client_phone: '(21) 91111-2222', date: dates[5], time: '09:00', status: 'pending', payment_status: 'pending', price: 8500 },
    { user_id: userId, service_id: serviceIds[3], client_name: 'Lucas Ferreira', client_phone: '(21) 92222-3333', date: dates[6], time: '10:00', status: 'pending', payment_status: 'pending', price: 7000 },
    { user_id: userId, service_id: serviceIds[0], client_name: 'Rafael Costa', client_phone: '(21) 93333-4444', date: dates[7], time: '11:00', status: 'pending', payment_status: 'pending', price: 4000 },
    { user_id: userId, service_id: serviceIds[1], client_name: 'Bruno Lima', client_phone: '(21) 94444-5555', date: dates[8], time: '16:00', status: 'pending', payment_status: 'pending', price: 6000 },
    { user_id: userId, service_id: serviceIds[2], client_name: 'Felipe Santos', client_phone: '(21) 95555-6666', date: dates[9], time: '17:00', status: 'pending', payment_status: 'pending', price: 8500 },
  ];

  const { error: aptError } = await supabase.from('appointments').insert(appointments);

  if (aptError) console.log('Erro appointments:', aptError.message);
  else console.log('Agendamentos criados:', appointments.length);

  const { error: breakError } = await supabase.from('breaks').insert([
    { user_id: userId, name: 'Almoço', start_time: '12:00', end_time: '13:00' },
  ]);

  if (breakError) console.log('Erro breaks:', breakError.message);
  else console.log('Pausas criadas');

  console.log('\n✅ Segundo usuário de teste criado com sucesso!');
  console.log('📧 Email: teste2@exemplo.com');
  console.log('🔑 Senha: Teste456!');
  console.log('\n📊 Dados criados:');
  console.log('   - 4 serviços (Barbearia)');
  console.log('   - 5 clientes');
  console.log('   - 10 agendamentos (5 completos, 5 pendentes)');
  console.log('   - Receita: R$ 28.500 em agendamentos pagos');
}

createTestUser2().catch(console.error);
