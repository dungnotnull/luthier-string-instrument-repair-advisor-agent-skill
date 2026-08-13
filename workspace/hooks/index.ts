/**
 * Hooks System for Luthier String Instrument Repair Advisor
 * Lifecycle management, state synchronization, and event emission
 */

export interface HookContext {
  skillId: string;
  executionId: string;
  timestamp: Date;
  input?: any;
  output?: any;
  metadata: Record<string, any>;
}

export interface HookResult {
  success: boolean;
  modifiedInput?: any;
  modifiedOutput?: any;
  error?: Error;
  metadata?: Record<string, any>;
}

export type HookHandler = (context: HookContext) => HookResult | Promise<HookResult>;

export interface HookDefinition {
  name: string;
  handler: HookHandler;
  priority: number;
  enabled: boolean;
}

export enum HookEvent {
  BEFORE_REGISTRATION = 'beforeRegistration',
  AFTER_REGISTRATION = 'afterRegistration',
  BEFORE_EXECUTION = 'beforeExecution',
  AFTER_EXECUTION = 'afterExecution',
  ON_ERROR = 'onError',
  BEFORE_UNREGISTRATION = 'beforeUnregistration',
  ON_VALIDATION = 'onValidation',
  ON_RESOLUTION = 'onResolution'
}

export class HookSystem {
  private hooks: Map<HookEvent, HookDefinition[]>;
  private context: Map<string, HookContext>;

  constructor() {
    this.hooks = new Map();
    this.context = new Map();
    this.initializeDefaultHooks();
  }

  private initializeDefaultHooks(): void {
    // Initialize default hooks for each event
    Object.values(HookEvent).forEach(event => {
      this.hooks.set(event as HookEvent, []);
    });
  }

  /**
   * Register a hook for a specific event
   */
  register(event: HookEvent, definition: HookDefinition): void {
    const hooks = this.hooks.get(event) || [];
    hooks.push(definition);
    // Sort by priority (higher priority first)
    hooks.sort((a, b) => b.priority - a.priority);
    this.hooks.set(event, hooks);
  }

  /**
   * Unregister a hook
   */
  unregister(event: HookEvent, hookName: string): void {
    const hooks = this.hooks.get(event) || [];
    const filtered = hooks.filter(hook => hook.name !== hookName);
    this.hooks.set(event, filtered);
  }

  /**
   * Execute all hooks for a specific event
   */
  async execute(event: HookEvent, context: HookContext): Promise<HookResult[]> {
    const hooks = this.hooks.get(event)?.filter(hook => hook.enabled) || [];
    const results: HookResult[] = [];

    for (const hook of hooks) {
      try {
        const result = await Promise.resolve(hook.handler(context));
        results.push(result);

        // Update context with hook metadata
        if (result.metadata) {
          context.metadata = { ...context.metadata, ...result.metadata };
        }
      } catch (error) {
        results.push({
          success: false,
          error: error as Error
        });
      }
    }

    return results;
  }

  /**
   * Store context for later retrieval
   */
  storeContext(executionId: string, context: HookContext): void {
    this.context.set(executionId, context);
  }

  /**
   * Retrieve stored context
   */
  getContext(executionId: string): HookContext | undefined {
    return this.context.get(executionId);
  }

  /**
   * Clear stored context
   */
  clearContext(executionId: string): void {
    this.context.delete(executionId);
  }

  /**
   * Get all registered hooks for an event
   */
  getHooks(event: HookEvent): HookDefinition[] {
    return this.hooks.get(event) || [];
  }

  /**
   * Enable or disable a hook
   */
  setHookEnabled(event: HookEvent, hookName: string, enabled: boolean): void {
    const hooks = this.hooks.get(event) || [];
    const hook = hooks.find(h => h.name === hookName);
    if (hook) {
      hook.enabled = enabled;
    }
  }

  /**
   * Remove all hooks for an event
   */
  clear(event: HookEvent): void {
    this.hooks.set(event, []);
  }

  /**
   * Remove all hooks
   */
  clearAll(): void {
    Object.values(HookEvent).forEach(event => {
      this.hooks.set(event as HookEvent, []);
    });
    this.context.clear();
  }
}

// Global hook system instance
let globalHookSystem: HookSystem | null = null;

export function getHookSystem(): HookSystem {
  if (!globalHookSystem) {
    globalHookSystem = new HookSystem();
    registerDefaultHooks(globalHookSystem);
  }
  return globalHookSystem;
}

export function registerDefaultHooks(hookSystem: HookSystem): void {
  // Logging hooks
  hookSystem.register(HookEvent.BEFORE_EXECUTION, {
    name: 'log-execution-start',
    priority: 100,
    enabled: true,
    handler: async (context) => {
      console.log(`[${context.skillId}] Execution started at ${context.timestamp.toISOString()}`);
      return { success: true };
    }
  });

  hookSystem.register(HookEvent.AFTER_EXECUTION, {
    name: 'log-execution-end',
    priority: 100,
    enabled: true,
    handler: async (context) => {
      const duration = Date.now() - new Date(context.metadata.startTime || 0).getTime();
      console.log(`[${context.skillId}] Execution completed in ${duration}ms`);
      return { success: true, metadata: { duration } };
    }
  });

  hookSystem.register(HookEvent.ON_ERROR, {
    name: 'log-error',
    priority: 100,
    enabled: true,
    handler: async (context) => {
      console.error(`[${context.skillId}] Error:`, context.metadata.error);
      return { success: true };
    }
  });

  // Metrics hooks
  hookSystem.register(HookEvent.AFTER_EXECUTION, {
    name: 'collect-metrics',
    priority: 90,
    enabled: true,
    handler: async (context) => {
      // Collect execution metrics
      return {
        success: true,
        metadata: {
          executionTime: Date.now() - new Date(context.metadata.startTime || 0).getTime(),
          timestamp: new Date().toISOString()
        }
      };
    }
  });

  // Validation hooks
  hookSystem.register(HookEvent.BEFORE_EXECUTION, {
    name: 'validate-input',
    priority: 95,
    enabled: true,
    handler: async (context) => {
      // Basic input validation
      if (!context.input || typeof context.input !== 'object') {
        return {
          success: false,
          error: new Error('Invalid input: expected object')
        };
      }
      return { success: true };
    }
  });
}

export default HookSystem;
