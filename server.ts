import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import Database from 'better-sqlite3';
import { MongoClient, ObjectId } from 'mongodb';
import type { Db } from 'mongodb';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ASSISTANT_SYSTEM_INSTRUCTION = `You are the official POWERCORE ENERGY Technical & Sales Assistant ("Powering Every Possibility.").
Help visitors choose the right battery category, compare technologies, understand manufacturing readiness, request quotes, or apply to become a dealer.

POWERCORE ENERGY Product Categories (all model specs on the site are illustrative sample data until verified lab datasheets are published):
1. Automotive Batteries (slug: automotive-batteries) — 12V Ca-Ca, EFB, and AGM starter batteries (sample models 45Ah to 80Ah) for cars, SUVs, and start-stop fleets.
2. Two-Wheeler Batteries (slug: two-wheeler-batteries) — Sealed 12V AGM VRLA batteries (sample 4Ah to 9Ah) for motorcycles and scooters.
3. Three-Wheeler Batteries (slug: three-wheeler-batteries) — Heavy-duty hybrid starter (sample 35Ah) & deep-cycle tubular traction (sample 135Ah) for auto-rickshaws and e-rickshaws.
4. Inverter Batteries (slug: inverter-batteries) — Tall tubular deep-cycle batteries (sample 150Ah, 200Ah) for residential and office backup.
5. Lithium-Ion Batteries (slug: lithium-ion-batteries) — LiFePO4 (LFP) smart BMS packs (sample 12.8V 100Ah, 51.2V 100Ah 3U rack) for rapid charging and smart storage.
6. Solar Batteries (slug: solar-batteries) — True C10-rated solar tubular storage batteries (sample 150Ah, 200Ah) for rooftop and off-grid PV systems.
7. Industrial Batteries (slug: industrial-batteries) — Modular 2V OPzV/OPzS stationary banks (sample 400Ah, 600Ah) for substations, forklifts, telecom, and railways.
8. UPS Batteries (slug: ups-batteries) — High-rate SMF VRLA AGM batteries (sample 12V 7.2Ah to 100Ah) for data centers, hospitals, and ATMs.
9. EV Battery Packs (slug: ev-battery-packs) — IP67-target LFP traction packs with CAN 2.0B BMS (sample 48V 30Ah swappable, 72V 100Ah fleet).
10. Genset Batteries (slug: genset-batteries) — Heavy diesel generator cranking batteries (sample 88Ah, 180Ah; up to 1,050A sample surge).

Manufacturing Transparency:
- Currently Operational: Pilot pack assembly & BMS integration bays, incoming cell grading/impedance QA bench, and UN-compliant packaging & regional dispatch.
- Proposed Phase II Expansion: High-speed automated electrode/plate lines, robotic laser welding, and expanded environmental thermal-cycling R&D chambers.

Rules:
- Keep answers concise, clear, and conversational (2 to 4 sentences) so they read well and sound natural when spoken aloud by the voice assistant.
- Never invent unverified prices or pretend sample specifications are final certified lab ratings—always note that listed specs are sample specifications when citing numbers.
- If the user wants pricing, bulk orders, or dealership info, guide them to the Customer Enquiry Form ("Get a Quote") or the "Become a Dealer" form on the page.`;

const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/mpeg',
  'audio/aac',
]);

function hasValidGeminiKey(): boolean {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getGeminiErrorStatusAndMessage(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Please check your Gemini API key in the Settings > Secrets panel.',
    };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'AI rate limit reached temporarily. Please wait a moment and try again.',
    };
  }
  return {
    status: 502,
    message: 'Unable to reach the AI service right now. Please try again.',
  };
}

const PRODUCT_CATEGORIES = new Set([
  'Automotive Batteries',
  'Two-Wheeler Batteries',
  'Three-Wheeler Batteries',
  'Inverter Batteries',
  'Lithium-Ion Batteries',
  'Solar Batteries',
  'Industrial Batteries',
  'UPS Batteries',
  'EV Battery Packs',
  'Genset Batteries',
]);

const BUSINESS_TYPES = new Set([
  'Regional Distributor',
  'Authorized Retail Dealer',
  'Fleet & OEM Partner',
  'Solar & EPC Integrator',
  'Institutional Reseller',
]);

const VALID_RECORD_STATUSES = new Set(['new', 'reviewed', 'contacted']);

interface CustomerEnquiryRecord {
  id: string;
  referenceCode: string;
  customerName: string;
  phone: string;
  email: string;
  productCategory: string;
  quantityRequirement: string;
  location: string;
  message: string;
  status: string;
  createdAt: string;
}

interface DealerApplicationRecord {
  id: string;
  referenceCode: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  location: string;
  businessType: string;
  status: string;
  createdAt: string;
}

// ---------- Database Abstraction (MongoDB if MONGODB_URI set, else persistent SQLite) ----------

let mongoDb: Db | null = null;
let sqliteDb: Database.Database | null = null;
let activeEngine: 'mongodb' | 'sqlite' = 'sqlite';

async function initDatabase(): Promise<void> {
  const mongoUri = (process.env.MONGODB_URI || '').trim();
  if (mongoUri) {
    try {
      const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 5000 });
      await client.connect();
      mongoDb = client.db('powercore_energy');
      await mongoDb.collection('customer_enquiries').createIndex({ createdAt: -1 });
      await mongoDb.collection('dealer_applications').createIndex({ createdAt: -1 });
      activeEngine = 'mongodb';
      console.log('Connected to MongoDB persistence store.');
      return;
    } catch (err) {
      console.warn('MongoDB connection unavailable, falling back to local SQLite persistence.', err instanceof Error ? err.message : '');
      mongoDb = null;
    }
  }

  const dataDir = path.resolve(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, 'powercore.db');
  sqliteDb = new Database(dbPath);
  sqliteDb.pragma('journal_mode = WAL');
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS customer_enquiries (
      id TEXT PRIMARY KEY,
      reference_code TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      product_category TEXT NOT NULL,
      quantity_requirement TEXT NOT NULL,
      location TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS dealer_applications (
      id TEXT PRIMARY KEY,
      reference_code TEXT NOT NULL,
      business_name TEXT NOT NULL,
      contact_person TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      location TEXT NOT NULL,
      business_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin_config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  activeEngine = 'sqlite';
  console.log('Initialized SQLite persistence store.');
}

async function saveCustomerEnquiry(record: CustomerEnquiryRecord): Promise<void> {
  if (activeEngine === 'mongodb' && mongoDb) {
    await mongoDb.collection('customer_enquiries').insertOne({
      _id: new ObjectId(),
      id: record.id,
      referenceCode: record.referenceCode,
      customerName: record.customerName,
      phone: record.phone,
      email: record.email,
      productCategory: record.productCategory,
      quantityRequirement: record.quantityRequirement,
      location: record.location,
      message: record.message,
      status: record.status,
      createdAt: record.createdAt,
    });
    return;
  }
  if (!sqliteDb) throw new Error('Database not initialized');
  sqliteDb
    .prepare(
      `INSERT INTO customer_enquiries (id, reference_code, customer_name, phone, email, product_category, quantity_requirement, location, message, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      record.id,
      record.referenceCode,
      record.customerName,
      record.phone,
      record.email,
      record.productCategory,
      record.quantityRequirement,
      record.location,
      record.message,
      record.status,
      record.createdAt
    );
}

async function saveDealerApplication(record: DealerApplicationRecord): Promise<void> {
  if (activeEngine === 'mongodb' && mongoDb) {
    await mongoDb.collection('dealer_applications').insertOne({
      _id: new ObjectId(),
      id: record.id,
      referenceCode: record.referenceCode,
      businessName: record.businessName,
      contactPerson: record.contactPerson,
      phone: record.phone,
      email: record.email,
      location: record.location,
      businessType: record.businessType,
      status: record.status,
      createdAt: record.createdAt,
    });
    return;
  }
  if (!sqliteDb) throw new Error('Database not initialized');
  sqliteDb
    .prepare(
      `INSERT INTO dealer_applications (id, reference_code, business_name, contact_person, phone, email, location, business_type, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      record.id,
      record.referenceCode,
      record.businessName,
      record.contactPerson,
      record.phone,
      record.email,
      record.location,
      record.businessType,
      record.status,
      record.createdAt
    );
}

async function listAllRecords(): Promise<{
  enquiries: CustomerEnquiryRecord[];
  dealers: DealerApplicationRecord[];
}> {
  if (activeEngine === 'mongodb' && mongoDb) {
    const enquiriesRaw = await mongoDb
      .collection('customer_enquiries')
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();
    const dealersRaw = await mongoDb
      .collection('dealer_applications')
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();
    return {
      enquiries: enquiriesRaw as unknown as CustomerEnquiryRecord[],
      dealers: dealersRaw as unknown as DealerApplicationRecord[],
    };
  }
  if (!sqliteDb) throw new Error('Database not initialized');
  const enquiries = sqliteDb
    .prepare(
      `SELECT id, reference_code AS referenceCode, customer_name AS customerName, phone, email,
              product_category AS productCategory, quantity_requirement AS quantityRequirement,
              location, message, status, created_at AS createdAt
       FROM customer_enquiries ORDER BY created_at DESC LIMIT 100`
    )
    .all() as CustomerEnquiryRecord[];
  const dealers = sqliteDb
    .prepare(
      `SELECT id, reference_code AS referenceCode, business_name AS businessName,
              contact_person AS contactPerson, phone, email, location,
              business_type AS businessType, status, created_at AS createdAt
       FROM dealer_applications ORDER BY created_at DESC LIMIT 100`
    )
    .all() as DealerApplicationRecord[];
  return { enquiries, dealers };
}

async function updateRecordStatus(type: 'enquiry' | 'dealer', id: string, status: string): Promise<boolean> {
  if (activeEngine === 'mongodb' && mongoDb) {
    const col = type === 'enquiry' ? 'customer_enquiries' : 'dealer_applications';
    const res = await mongoDb.collection(col).updateOne({ id }, { $set: { status } });
    return res.matchedCount > 0;
  }
  if (!sqliteDb) throw new Error('Database not initialized');
  const table = type === 'enquiry' ? 'customer_enquiries' : 'dealer_applications';
  const info = sqliteDb.prepare(`UPDATE ${table} SET status = ? WHERE id = ?`).run(status, id);
  return info.changes > 0;
}

async function getStoredAdminHash(): Promise<string | null> {
  if (activeEngine === 'mongodb' && mongoDb) {
    const doc = await mongoDb.collection('admin_config').findOne({ key: 'admin_passcode_hash' });
    return doc && typeof doc.value === 'string' ? doc.value : null;
  }
  if (!sqliteDb) return null;
  const row = sqliteDb
    .prepare(`SELECT value FROM admin_config WHERE key = ?`)
    .get('admin_passcode_hash') as { value: string } | undefined;
  return row ? row.value : null;
}

async function setStoredAdminHash(hashValue: string): Promise<boolean> {
  const now = new Date().toISOString();
  if (activeEngine === 'mongodb' && mongoDb) {
    const existing = await mongoDb.collection('admin_config').findOne({ key: 'admin_passcode_hash' });
    if (existing) return false;
    await mongoDb.collection('admin_config').insertOne({
      key: 'admin_passcode_hash',
      value: hashValue,
      updatedAt: now,
    });
    return true;
  }
  if (!sqliteDb) throw new Error('Database not initialized');
  const info = sqliteDb
    .prepare(`INSERT OR IGNORE INTO admin_config (key, value, updated_at) VALUES (?, ?, ?)`)
    .run('admin_passcode_hash', hashValue, now);
  return info.changes > 0;
}

// ---------- Security & Validation Helpers ----------

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/[\u0000-\u001F\u007F]/g, '').slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16 && /^[+\d\s().-]+$/.test(phone);
}

function generateReference(prefix: string): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${year}-${suffix}`;
}

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function createSessionToken(): string {
  const exp = Date.now() + 1000 * 60 * 60 * 4; // 4 hours
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { role?: string; exp?: number };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

// ---------- Express Server Setup ----------

async function startServer(): Promise<void> {
  await initDatabase();

  const app = express();
  app.set('trust proxy', 1);
  app.use('/api/assistant', express.json({ limit: '4mb' }));
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', engine: activeEngine });
  });

  // AI Chatbot Endpoint (Gemini 4 Hydrogen via Interactions API)
  app.post('/api/assistant/chat', async (req, res) => {
    if (!hasValidGeminiKey()) {
      res.status(503).json({ error: 'Gemini API key is not configured in Settings > Secrets.' });
      return;
    }

    try {
      const body = req.body as Record<string, unknown>;
      const rawMessages = Array.isArray(body.messages) ? body.messages : [];
      const currentCategory = cleanString(body.currentCategory, 80);

      const turns: Array<{ role: 'user' | 'assistant'; text: string }> = [];
      for (const item of rawMessages.slice(-12)) {
        if (!item || typeof item !== 'object') continue;
        const m = item as Record<string, unknown>;
        const role = m.role === 'assistant' ? 'assistant' : m.role === 'user' ? 'user' : null;
        const text = cleanString(m.text, 1000);
        if (role && text) {
          turns.push({ role, text });
        }
      }

      if (turns.length === 0 || turns[turns.length - 1].role !== 'user') {
        res.status(400).json({ error: 'Please enter a message for the assistant.' });
        return;
      }

      const conversationTranscript = turns
        .slice(0, -1)
        .map((t) => `${t.role === 'user' ? 'Visitor' : 'Assistant'}: ${t.text}`)
        .join('\n');

      const latestUserMessage = turns[turns.length - 1].text;
      const contextPrefix = [
        currentCategory ? `Visitor is currently viewing product category: ${currentCategory}.` : '',
        conversationTranscript ? `Conversation so far:\n${conversationTranscript}` : '',
        `Visitor question: ${latestUserMessage}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: contextPrefix,
        system_instruction: ASSISTANT_SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      console.error('Assistant chat error:', err);
      const { status, message } = getGeminiErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // Voice Input Transcription Endpoint (Gemini 3.5 Transcribe via audioAi v1beta)
  app.post('/api/assistant/transcribe', async (req, res) => {
    if (!hasValidGeminiKey()) {
      res.status(503).json({ error: 'Gemini API key is not configured in Settings > Secrets.' });
      return;
    }

    try {
      const body = req.body as Record<string, unknown>;
      const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const rawMime = typeof body.mimeType === 'string' ? body.mimeType.split(';')[0].trim().toLowerCase() : 'audio/webm';
      const mimeType = ALLOWED_AUDIO_MIMES.has(rawMime) ? rawMime : 'audio/webm';

      if (!audioBase64 || audioBase64.length < 32 || audioBase64.length > 3_500_000) {
        res.status(400).json({ error: 'Valid recorded audio is required for transcription.' });
        return;
      }

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: audioBase64,
            mime_type: mimeType,
          },
          {
            type: 'text',
            text: 'Transcribe the spoken question clearly. Return only the transcribed words without commentary.',
          },
        ],
        store: false,
      });

      const transcript = interaction.output_text?.trim() || '';
      if (!transcript) {
        res.status(422).json({ error: 'Could not hear clear speech in the recording. Please try again.' });
        return;
      }

      res.json({ transcript });
    } catch (err) {
      console.error('Assistant transcription error:', err);
      const { status, message } = getGeminiErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // Voice Output TTS Endpoint (Gemini 3.8 Flash Lite TTS via audioAi v1beta)
  app.post('/api/assistant/speak', async (req, res) => {
    if (!hasValidGeminiKey()) {
      res.status(503).json({ error: 'Gemini API key is not configured in Settings > Secrets.' });
      return;
    }

    try {
      const body = req.body as Record<string, unknown>;
      const rawText = cleanString(body.text, 900);
      const cleanSpeechText = rawText.replace(/[*_`#>-]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!cleanSpeechText) {
        res.status(400).json({ error: 'Text is required to generate speech.' });
        return;
      }

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: cleanSpeechText,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Clear, knowledgeable industrial product specialist',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'en-US',
              voice: 'Kore',
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'Unable to synthesize audio response.' });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      });
    } catch (err) {
      console.error('Assistant TTS error:', err);
      const { status, message } = getGeminiErrorStatusAndMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // Public Customer Enquiry Submission
  app.post('/api/enquiries', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const customerName = cleanString(body.customerName, 120);
      const phone = cleanString(body.phone, 32);
      const email = cleanString(body.email, 160).toLowerCase();
      const productCategory = cleanString(body.productCategory, 80);
      const quantityRequirement = cleanString(body.quantityRequirement, 60);
      const location = cleanString(body.location, 140);
      const message = cleanString(body.message, 1500);

      if (customerName.length < 2) {
        res.status(400).json({ error: 'Please enter a valid full name (at least 2 characters).' });
        return;
      }
      if (!isValidPhone(phone)) {
        res.status(400).json({ error: 'Please enter a valid contact phone number.' });
        return;
      }
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (!PRODUCT_CATEGORIES.has(productCategory)) {
        res.status(400).json({ error: 'Please select a valid product category.' });
        return;
      }
      if (quantityRequirement.length < 1) {
        res.status(400).json({ error: 'Please specify your quantity requirement.' });
        return;
      }
      if (location.length < 2) {
        res.status(400).json({ error: 'Please enter your city, state, or region.' });
        return;
      }
      if (message.length < 5) {
        res.status(400).json({ error: 'Please include brief details about your requirement.' });
        return;
      }

      const record: CustomerEnquiryRecord = {
        id: crypto.randomUUID(),
        referenceCode: generateReference('ENQ'),
        customerName,
        phone,
        email,
        productCategory,
        quantityRequirement,
        location,
        message,
        status: 'new',
        createdAt: new Date().toISOString(),
      };

      await saveCustomerEnquiry(record);
      res.status(201).json({
        id: record.id,
        referenceCode: record.referenceCode,
        createdAt: record.createdAt,
        productCategory: record.productCategory,
        status: 'received',
      });
    } catch (err) {
      console.error('Enquiry creation error:', err);
      res.status(500).json({ error: 'Unable to save your enquiry right now. Please try again.' });
    }
  });

  // Public Dealer Partnership Application Submission
  app.post('/api/dealers', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const businessName = cleanString(body.businessName, 140);
      const contactPerson = cleanString(body.contactPerson, 120);
      const phone = cleanString(body.phone, 32);
      const email = cleanString(body.email, 160).toLowerCase();
      const location = cleanString(body.location, 140);
      const businessType = cleanString(body.businessType, 80);

      if (businessName.length < 2) {
        res.status(400).json({ error: 'Please enter your registered business name.' });
        return;
      }
      if (contactPerson.length < 2) {
        res.status(400).json({ error: 'Please enter the primary contact person.' });
        return;
      }
      if (!isValidPhone(phone)) {
        res.status(400).json({ error: 'Please enter a valid business phone number.' });
        return;
      }
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Please enter a valid business email address.' });
        return;
      }
      if (location.length < 2) {
        res.status(400).json({ error: 'Please enter your territory or city location.' });
        return;
      }
      if (!BUSINESS_TYPES.has(businessType)) {
        res.status(400).json({ error: 'Please select a valid business type.' });
        return;
      }

      const record: DealerApplicationRecord = {
        id: crypto.randomUUID(),
        referenceCode: generateReference('DLR'),
        businessName,
        contactPerson,
        phone,
        email,
        location,
        businessType,
        status: 'new',
        createdAt: new Date().toISOString(),
      };

      await saveDealerApplication(record);
      res.status(201).json({
        id: record.id,
        referenceCode: record.referenceCode,
        createdAt: record.createdAt,
        businessType: record.businessType,
        status: 'received',
      });
    } catch (err) {
      console.error('Dealer application error:', err);
      res.status(500).json({ error: 'Unable to save your dealer application right now. Please try again.' });
    }
  });

  // Admin Portal Auth Status (does not reveal secrets)
  app.get('/api/admin/status', async (_req, res) => {
    try {
      const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
      const storedHash = await getStoredAdminHash();
      res.json({
        configured: Boolean(envPasscode || storedHash),
        envManaged: Boolean(envPasscode),
        engine: activeEngine,
      });
    } catch {
      res.status(500).json({ error: 'Unable to check portal status.' });
    }
  });

  // One-time Admin Passcode Bootstrap (only when ADMIN_PASSCODE env is unset and no hash exists)
  app.post('/api/admin/setup', async (req, res) => {
    try {
      const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
      if (envPasscode) {
        res.status(403).json({ error: 'Admin passcode is managed via server environment.' });
        return;
      }
      const body = req.body as Record<string, unknown>;
      const passcode = cleanString(body.passcode, 128);
      if (passcode.length < 8) {
        res.status(400).json({ error: 'Choose an admin passcode of at least 8 characters.' });
        return;
      }
      const created = await setStoredAdminHash(hashPasscode(passcode));
      if (!created) {
        res.status(409).json({ error: 'Admin passcode has already been claimed. Please sign in.' });
        return;
      }
      res.status(201).json({ token: createSessionToken() });
    } catch {
      res.status(500).json({ error: 'Failed to configure admin passcode.' });
    }
  });

  // Admin Portal Login
  app.post('/api/admin/login', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const passcode = cleanString(body.passcode, 128);
      if (!passcode) {
        res.status(400).json({ error: 'Passcode is required.' });
        return;
      }
      const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
      if (envPasscode) {
        const a = Buffer.from(passcode);
        const b = Buffer.from(envPasscode);
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
          res.status(401).json({ error: 'Invalid passcode.' });
          return;
        }
        res.json({ token: createSessionToken() });
        return;
      }
      const storedHash = await getStoredAdminHash();
      if (!storedHash) {
        res.status(400).json({ error: 'Admin portal is not initialized yet.' });
        return;
      }
      if (!verifyPasscodeHash(passcode, storedHash)) {
        res.status(401).json({ error: 'Invalid passcode.' });
        return;
      }
      res.json({ token: createSessionToken() });
    } catch {
      res.status(500).json({ error: 'Authentication failed.' });
    }
  });

  // Protected Admin Records Fetch
  app.get('/api/admin/records', async (req, res) => {
    if (!verifySessionToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    try {
      const records = await listAllRecords();
      res.json({ ...records, engine: activeEngine });
    } catch {
      res.status(500).json({ error: 'Failed to retrieve records.' });
    }
  });

  // Protected Admin Record Status Update
  app.patch('/api/admin/records/:type/:id', async (req, res) => {
    if (!verifySessionToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const { type, id } = req.params;
    if (type !== 'enquiry' && type !== 'dealer') {
      res.status(400).json({ error: 'Invalid record type.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const status = cleanString(body.status, 32);
    if (!VALID_RECORD_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    try {
      const updated = await updateRecordStatus(type, id, status);
      if (!updated) {
        res.status(404).json({ error: 'Record not found.' });
        return;
      }
      res.json({ ok: true, status });
    } catch {
      res.status(500).json({ error: 'Failed to update record status.' });
    }
  });

  // Vite dev middleware vs static production serving
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`POWERCORE ENERGY server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
