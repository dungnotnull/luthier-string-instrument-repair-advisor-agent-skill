/**
 * Configuration Management System
 * Type-safe configuration with environment variable handling, LLM parameters, and feature flags
 */

export interface LLMConfig {
  model: string;
  temperature: number;
  maxTokens: number;
  topP: number;
  topK: number;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
}

export interface FeatureFlags {
  enableDiagnosticLogging: boolean;
  enablePerformanceTracking: boolean;
  enableErrorRecovery: boolean;
  enableCaching: boolean;
  enableValidation: boolean;
  strictMode: boolean;
}

export interface SystemConfig {
  environment: 'development' | 'staging' | 'production';
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  version: string;
  llm: LLMConfig;
  features: FeatureFlags;
}

const DEFAULT_CONFIG: SystemConfig = {
  environment: process.env.NODE_ENV as any || 'development',
  logLevel: (process.env.LOG_LEVEL as any) || 'info',
  version: '1.0.0',
  llm: {
    model: process.env.LLM_MODEL || 'claude-opus-4-7',
    temperature: parseFloat(process.env.LLM_TEMPERATURE || '0.7'),
    maxTokens: parseInt(process.env.LLM_MAX_TOKENS || '4096'),
    topP: parseFloat(process.env.LLM_TOP_P || '0.95'),
    topK: parseInt(process.env.LLM_TOP_K || '40'),
    timeout: parseInt(process.env.LLM_TIMEOUT || '120000'),
    retryAttempts: parseInt(process.env.LLM_RETRY_ATTEMPTS || '3'),
    retryDelay: parseInt(process.env.LLM_RETRY_DELAY || '1000'),
  },
  features: {
    enableDiagnosticLogging: process.env.ENABLE_DIAGNOSTIC_LOGGING === 'true',
    enablePerformanceTracking: process.env.ENABLE_PERFORMANCE_TRACKING !== 'false',
    enableErrorRecovery: process.env.ENABLE_ERROR_RECOVERY !== 'false',
    enableCaching: process.env.ENABLE_CACHING !== 'false',
    enableValidation: process.env.ENABLE_VALIDATION !== 'false',
    strictMode: process.env.STRICT_MODE === 'true',
  },
};

class ConfigManager {
  private config: SystemConfig;

  constructor(config?: Partial<SystemConfig>) {
    this.config = this.mergeConfig(DEFAULT_CONFIG, config || {});
  }

  private mergeConfig(base: SystemConfig, override: Partial<SystemConfig>): SystemConfig {
    return {
      ...base,
      ...override,
      llm: { ...base.llm, ...override.llm },
      features: { ...base.features, ...override.features },
    };
  }

  getConfig(): SystemConfig {
    return { ...this.config };
  }

  getLLMConfig(): LLMConfig {
    return { ...this.config.llm };
  }

  getFeatureFlags(): FeatureFlags {
    return { ...this.config.features };
  }

  updateConfig(updates: Partial<SystemConfig>): void {
    this.config = this.mergeConfig(this.config, updates);
  }

  isProduction(): boolean {
    return this.config.environment === 'production';
  }

  isDevelopment(): boolean {
    return this.config.environment === 'development';
  }

  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.config.llm.temperature < 0 || this.config.llm.temperature > 2) {
      errors.push('LLM temperature must be between 0 and 2');
    }

    if (this.config.llm.maxTokens < 1 || this.config.llm.maxTokens > 200000) {
      errors.push('LLM maxTokens must be between 1 and 200000');
    }

    if (this.config.llm.topP < 0 || this.config.llm.topP > 1) {
      errors.push('LLM topP must be between 0 and 1');
    }

    if (this.config.llm.timeout < 1000) {
      errors.push('LLM timeout must be at least 1000ms');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

// Singleton instance
let configInstance: ConfigManager | null = null;

export function initializeConfig(config?: Partial<SystemConfig>): ConfigManager {
  if (!configInstance) {
    configInstance = new ConfigManager(config);
    const validation = configInstance.validate();
    if (!validation.valid) {
      throw new Error(`Invalid configuration: ${validation.errors.join(', ')}`);
    }
  }
  return configInstance;
}

export function getConfig(): ConfigManager {
  if (!configInstance) {
    throw new Error('Config not initialized. Call initializeConfig first.');
  }
  return configInstance;
}

export default ConfigManager;
