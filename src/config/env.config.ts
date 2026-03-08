import * as dotenv from 'dotenv';
import * as path from 'path';

export interface EnvConfig {
  pegaBaseUrl: string;
  pegaUsername: string;
  pegaPassword: string;
  ssoEnabled: boolean;
  ssoUsername: string;
  ssoPassword: string;
  environment: string;
}

export function getEnvConfig(): EnvConfig {
  const env = process.env.ENV || 'dev';
  dotenv.config({ path: path.resolve(__dirname, `environments/${env}.env`) });
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });

  return {
    pegaBaseUrl: process.env.PEGA_BASE_URL || 'https://pega-aml-dev.bankofamerica.com',
    pegaUsername: process.env.PEGA_USERNAME || '',
    pegaPassword: process.env.PEGA_PASSWORD || '',
    ssoEnabled: process.env.SSO_ENABLED === 'true',
    ssoUsername: process.env.SSO_USERNAME || '',
    ssoPassword: process.env.SSO_PASSWORD || '',
    environment: env,
  };
}
