import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const defaultDevSecret = 'kosmanage_default_secret_key_2026';
const jwtSecret = process.env.JWT_SECRET || defaultDevSecret;

if (nodeEnv === 'production' && (!process.env.JWT_SECRET || jwtSecret === defaultDevSecret)) {
  throw new Error(
    'FATAL: JWT_SECRET wajib dikonfigurasi di environment production dan tidak boleh memakai nilai default.'
  );
}

export const config = {
  port: parseInt(process.env.PORT || '5001', 10),
  nodeEnv,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  uploadDir: path.resolve(process.env.UPLOAD_DIR || './uploads'),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  whatsapp: {
    enabled: process.env.WHATSAPP_ENABLED === 'true',
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
    adminNumber: process.env.WHATSAPP_ADMIN_NUMBER || '6281234567890',
    apiVersion: process.env.WHATSAPP_API_VERSION || 'v20.0',
    templateName: process.env.WHATSAPP_TEMPLATE_NAME || 'kosmanage_payment_alert',
  },
};
