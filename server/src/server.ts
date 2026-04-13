import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

app.use(cors());
app.use(express.json());

// --- MOCK DATABASE ---
const patientsDB = [
  {
    id: "uuid-1",
    cardNumber: "MV-2026-00458312",
    fullName: "John Doe",
    bloodType: "O-",
    allergies: "Penicillin",
    records: [
      { id: '1', date: '2026-03-12', type: 'Diagnosis', doctor: 'Dr. Emily Chen' },
    ]
  }
];

// --- REST ENDPOINTS ---

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'MediVault API is running.' });
});

// GET Patient Digital Card (Hospital Scan Simulation)
app.get('/api/v1/patients/:cardNumber', (req, res) => {
  const patient = patientsDB.find(p => p.cardNumber === req.params.cardNumber);
  if (!patient) return res.status(404).json({ error: "Patient not found" });
  res.json({ success: true, patient });
});

// POST Create a new medical record
app.post('/api/v1/records', (req, res) => {
  const { cardNumber, type, doctor, description } = req.body;
  const patient = patientsDB.find(p => p.cardNumber === cardNumber);
  if (!patient) return res.status(404).json({ error: "Patient not found" });

  const newRecord = {
    id: Date.now().toString(),
    date: new Date().toISOString().split('T')[0],
    type, doctor, description
  };
  patient.records.push(newRecord);

  // Here you would also use Prisma to save to SQLite database
  res.status(201).json({ success: true, record: newRecord });
});

// POST Simulate wallet payment
app.post('/api/v1/wallet/pay', (req, res) => {
  const { cardNumber, amount, hospitalId } = req.body;
  // Mock logic: deduct balance, log transaction
  res.json({ success: true, message: `Payment of $${amount} approved by patient.` });
});


// --- REAL-TIME EMERGENCY PIPELINE ---
io.on('connection', (socket) => {
  console.log('Hospital Dashboard connected:', socket.id);

  // When mobile app triggers accident
  socket.on('emergency:trigger', async (data) => {
    console.log('\n[CRITICAL] Emergency Trigger Received ->', data);
    
    // Validate trigger data
    if(data.cardNumber && data.bpm) {
      // 1. Store alert in Prisma database (skipping in this mock)
      // 2. Find connected hospitals
      // 3. Broadcast to dashboards instantly
      console.log('--> Broadcasting to Hospital Dashboards...');
      io.emit('emergency:incoming', data);
    }
  });

  socket.on('disconnect', () => {
    console.log('Dashboard disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`=================================`);
  console.log(`🚀 MediVault Server running on port ${PORT}`);
  console.log(`=================================`);
});
