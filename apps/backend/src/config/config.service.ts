import { readFileSync, writeFileSync } from 'fs';
import yaml from 'yaml';
import { z } from 'zod';

export const ConfigZod = z.object({
  port: z.number().default(3000),
  frontendURL: z.string().default('http://localhost:5173'),
  mongoURL: z.string().default('mongodb://localhost:27017/todo-app'),

  auth: z.object({
    jwtSecret: z.string().default('secret@!@@~'),
    accessTokenExpiresIn: z.string().default('1h'),
    refreshTokenExpiresIn: z.string().default('1y'),
  }),
});

type ConfigType = z.infer<typeof ConfigZod>;

export class ConfigService {
  constructor(public values: ConfigType) {}
}

export function injectEnvToService() {
  console.log('injectEnvToService: config service has been called');

  const yml = readFileSync('env.yaml', 'utf-8');
  const config = yaml.parse(yml);

  return new ConfigService(ConfigZod.parse(config));
}

export const ParsedConfigs = injectEnvToService();
