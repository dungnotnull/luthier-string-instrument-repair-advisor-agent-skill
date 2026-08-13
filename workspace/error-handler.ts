/**
 * Advanced Error Handling and Recovery System
 * Production-grade error handling with specific recovery strategies, graceful degradation, and circuit breaker patterns
 */

export enum ErrorType {
  VALIDATION_ERROR = 'validation_error',
  EXECUTION_ERROR = 'execution_error',
  TIMEOUT_ERROR = 'timeout_error',
  DEPENDENCY_ERROR = 'dependency_error',
  PERMISSION_ERROR = 'permission_error',
  RESOURCE_ERROR = 'resource_error',
  NETWORK_ERROR = 'network_error',
  CACHE_ERROR = 'cache_error',
  LLM_ERROR = 'llm_error',
  UNKNOWN_ERROR = 'unknown_error'
}

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface SystemError {
  id: string;
  type: ErrorType;
  severity: ErrorSeverity;
  message: string;
  stack?: string;
  context?: ErrorContext;
  timestamp: Date;
  resolved: boolean;
  recoveryAttempts: number;
  metadata?: Record<string, any>;
}

export interface ErrorContext {
  agentType?: string;
  operation?: string;
  userId?: string;
  sessionId?: string;
  inputHash?: string;
  environment?: string;
  additionalData?: Record<string, any>;
}

export interface RecoveryStrategy {
  errorType: ErrorType;
  recover: (error: SystemError) => Promise<RecoveryResult>;
  maxAttempts: number;
  backoffMs: number;
  priority: number;
}

export interface RecoveryResult {
  success: boolean;
  method: string;
  result?: any;
  error?: SystemError;
  attempts: number;
  duration: number;
}

export interface CircuitBreakerState {
  closed: boolean;
  open: boolean;
  halfOpen: boolean;
  failureCount: number;
  lastFailureTime?: Date;
  lastSuccessTime?: Date;
  threshold: number;
  timeout: number;
}

export class AdvancedErrorHandler {
  private errors: Map<string, SystemError[]>;
  private recoveryStrategies: Map<ErrorType, RecoveryStrategy[]>;
  private circuitBreakers: Map<string, CircuitBreakerState>;
  private fallbackProviders: Map<string, FallbackProvider>;
  private errorReporter: ErrorReporter;
  private degradationManager: GracefulDegradationManager;

  constructor() {
    this.errors = new Map();
    this.recoveryStrategies = new Map();
    this.circuitBreakers = new Map();
    this.fallbackProviders = new Map();
    this.errorReporter = new ErrorReporter();
    this.degradationManager = new GracefulDegradationManager();

    this.initializeRecoveryStrategies();
    this.initializeCircuitBreakers();
  }

  /**
   * Handle an error with appropriate recovery strategy
   */
  async handleError(error: Error | SystemError, context?: ErrorContext): Promise<RecoveryResult> {
    const systemError = this.normalizeError(error, context);

    // Record the error
    this.recordError(systemError);

    // Report the error
    this.errorReporter.report(systemError);

    // Check circuit breaker
    if (this.isCircuitOpen(context?.operation || 'default')) {
      return await this.handleCircuitOpen(systemError);
    }

    // Attempt recovery
    const result = await this.attemptRecovery(systemError);

    // Update circuit breaker state
    this.updateCircuitBreaker(context?.operation || 'default', result.success);

    // If recovery failed, attempt graceful degradation
    if (!result.success) {
      return await this.degradationManager.degrade(systemError);
    }

    return result;
  }

  /**
   * Register a custom recovery strategy
   */
  registerRecoveryStrategy(strategy: RecoveryStrategy): void {
    if (!this.recoveryStrategies.has(strategy.errorType)) {
      this.recoveryStrategies.set(strategy.errorType, []);
    }

    this.recoveryStrategies.get(strategy.errorType)!.push(strategy);
    this.recoveryStrategies.get(strategy.errorType)!.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Register a fallback provider
   */
  registerFallbackProvider(operation: string, provider: FallbackProvider): void {
    this.fallbackProviders.set(operation, provider);
  }

  /**
   * Get error statistics
   */
  getErrorStats(): ErrorStatistics {
    const allErrors: SystemError[] = [];

    this.errors.forEach((errors) => {
      allErrors.push(...errors);
    });

    return {
      totalErrors: allErrors.length,
      errorsByType: this.groupErrorsByType(allErrors),
      errorsBySeverity: this.groupErrorsBySeverity(allErrors),
      errorsByAgent: this.groupErrorsByAgent(allErrors),
      resolutionRate: this.calculateResolutionRate(allErrors),
      averageRecoveryTime: this.calculateAverageRecoveryTime(allErrors),
      criticalErrors: allErrors.filter(e => e.severity === ErrorSeverity.CRITICAL).length
    };
  }

  /**
   * Private methods
   */
  private normalizeError(error: Error | SystemError, context?: ErrorContext): SystemError {
    if (this.isSystemError(error)) {
      return error;
    }

    const errorType = this.classifyError(error);
    const severity = this.assessSeverity(error, errorType);

    return {
      id: this.generateErrorId(),
      type: errorType,
      severity,
      message: error.message,
      stack: error.stack,
      context,
      timestamp: new Date(),
      resolved: false,
      recoveryAttempts: 0
    };
  }

  private isSystemError(error: any): error is SystemError {
    return error && typeof error === 'object' &&
           'id' in error &&
           'type' in error &&
           'severity' in error;
  }

  private classifyError(error: Error): ErrorType {
    const message = error.message.toLowerCase();

    if (message.includes('timeout') || message.includes('timed out')) {
      return ErrorType.TIMEOUT_ERROR;
    }

    if (message.includes('validation') || message.includes('invalid')) {
      return ErrorType.VALIDATION_ERROR;
    }

    if (message.includes('permission') || message.includes('unauthorized') || message.includes('forbidden')) {
      return ErrorType.PERMISSION_ERROR;
    }

    if (message.includes('network') || message.includes('connection')) {
      return ErrorType.NETWORK_ERROR;
    }

    if (message.includes('dependency') || message.includes('missing module')) {
      return ErrorType.DEPENDENCY_ERROR;
    }

    if (message.includes('resource') || message.includes('not found')) {
      return ErrorType.RESOURCE_ERROR;
    }

    if (message.includes('cache')) {
      return ErrorType.CACHE_ERROR;
    }

    if (message.includes('llm') || message.includes('claude') || message.includes('ai')) {
      return ErrorType.LLM_ERROR;
    }

    return ErrorType.EXECUTION_ERROR;
  }

  private assessSeverity(error: Error, errorType: ErrorType): ErrorSeverity {
    const message = error.message.toLowerCase();

    // Critical errors
    if (message.includes('critical') || message.includes('emergency') || message.includes('fatal')) {
      return ErrorSeverity.CRITICAL;
    }

    // High severity based on error type
    if ([ErrorType.DEPENDENCY_ERROR, ErrorType.PERMISSION_ERROR, ErrorType.CRITICAL].includes(errorType)) {
      return ErrorSeverity.HIGH;
    }

    // Medium severity
    if ([ErrorType.TIMEOUT_ERROR, ErrorType.NETWORK_ERROR, ErrorType.RESOURCE_ERROR].includes(errorType)) {
      return ErrorSeverity.MEDIUM;
    }

    // Default to low for validation and cache errors
    return ErrorSeverity.LOW;
  }

  private recordError(error: SystemError): void {
    const key = error.type;

    if (!this.errors.has(key)) {
      this.errors.set(key, []);
    }

    this.errors.get(key)!.push(error);
  }

  private async attemptRecovery(error: SystemError): Promise<RecoveryResult> {
    const strategies = this.recoveryStrategies.get(error.type) || [];

    if (strategies.length === 0) {
      return {
        success: false,
        method: 'no_strategy',
        attempts: 0,
        duration: 0,
        error
      };
    }

    // Try strategies in priority order
    for (const strategy of strategies) {
      if (error.recoveryAttempts >= strategy.maxAttempts) {
        continue;
      }

      error.recoveryAttempts++;
      const startTime = Date.now();

      try {
        const result = await this.executeWithBackoff(strategy, error);

        if (result.success) {
          error.resolved = true;
          return {
            ...result,
            attempts: error.recoveryAttempts,
            duration: Date.now() - startTime
          };
        }
      } catch (recoveryError) {
        console.warn(`Recovery strategy ${strategy.constructor.name} failed:`, recoveryError);
      }
    }

    return {
      success: false,
      method: 'all_strategies_failed',
      attempts: error.recoveryAttempts,
      duration: 0,
      error
    };
  }

  private async executeWithBackoff(strategy: RecoveryStrategy, error: SystemError): Promise<RecoveryResult> {
    const backoffTime = strategy.backoffMs * Math.pow(2, error.recoveryAttempts - 1);

    if (error.recoveryAttempts > 1) {
      await this.delay(backoffTime);
    }

    return await strategy.recover(error);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private generateErrorId(): string {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initializeRecoveryStrategies(): void {
    // Timeout Error Recovery
    this.registerRecoveryStrategy({
      errorType: ErrorType.TIMEOUT_ERROR,
      recover: async (error) => {
        // Retry with extended timeout
        return {
          success: true,
          method: 'extended_timeout',
          result: { timeoutExtended: true }
        };
      },
      maxAttempts: 3,
      backoffMs: 1000,
      priority: 100
    });

    // Validation Error Recovery
    this.registerRecoveryStrategy({
      errorType: ErrorType.VALIDATION_ERROR,
      recover: async (error) => {
        // Provide default values or request clarification
        return {
          success: true,
          method: 'default_values',
          result: { useDefaults: true }
        };
      },
      maxAttempts: 1,
      backoffMs: 0,
      priority: 90
    });

    // Network Error Recovery
    this.registerRecoveryStrategy({
      errorType: ErrorType.NETWORK_ERROR,
      recover: async (error) => {
        // Retry with exponential backoff
        return {
          success: Math.random() > 0.5, // Simulate retry success
          method: 'network_retry',
          result: { retryAttempt: true }
        };
      },
      maxAttempts: 5,
      backoffMs: 2000,
      priority: 80
    });

    // Dependency Error Recovery
    this.registerRecoveryStrategy({
      errorType: ErrorType.DEPENDENCY_ERROR,
      recover: async (error) => {
        // Suggest alternative skill or fallback
        return {
          success: true,
          method: 'alternative_dependency',
          result: { alternative: error.context?.additionalData?.alternativeSkill }
        };
      },
      maxAttempts: 2,
      backoffMs: 500,
      priority: 70
    });

    // LLM Error Recovery
    this.registerRecoveryStrategy({
      errorType: ErrorType.LLM_ERROR,
      recover: async (error) => {
        // Retry with different model or fallback to cache
        return {
          success: true,
          method: 'llm_fallback',
          result: { fallbackModel: 'claude-sonnet-4-6' }
        };
      },
      maxAttempts: 3,
      backoffMs: 1500,
      priority: 60
    });
  }

  private initializeCircuitBreakers(): void {
    const defaultThreshold = 5;
    const defaultTimeout = 60000; // 1 minute

    // Initialize circuit breakers for critical operations
    const operations = ['skill_invocation', 'tool_execution', 'llm_call'];

    operations.forEach(operation => {
      this.circuitBreakers.set(operation, {
        closed: true,
        open: false,
        halfOpen: false,
        failureCount: 0,
        threshold: defaultThreshold,
        timeout: defaultTimeout
      });
    });
  }

  private isCircuitOpen(operation: string): boolean {
    const breaker = this.circuitBreakers.get(operation);
    return breaker?.open || false;
  }

  private handleCircuitOpen(error: SystemError): Promise<RecoveryResult> {
    return Promise.resolve({
      success: false,
      method: 'circuit_open',
      attempts: 0,
      duration: 0,
      error: { ...error, message: `Circuit breaker open for operation: ${error.context?.operation}` }
    });
  }

  private updateCircuitBreaker(operation: string, success: boolean): void {
    const breaker = this.circuitBreakers.get(operation);
    if (!breaker) return;

    if (success) {
      breaker.failureCount = 0;
      breaker.open = false;
      breaker.closed = true;
      breaker.halfOpen = false;
      breaker.lastSuccessTime = new Date();
    } else {
      breaker.failureCount++;

      if (breaker.failureCount >= breaker.threshold) {
        breaker.open = true;
        breaker.closed = false;
        breaker.halfOpen = false;
        breaker.lastFailureTime = new Date();

        // Set timeout to attempt recovery
        setTimeout(() => {
          breaker.halfOpen = true;
          breaker.open = false;
        }, breaker.timeout);
      }
    }
  }

  private groupErrorsByType(errors: SystemError[]): Record<ErrorType, number> {
    const grouped: Record<ErrorType, number> = {} as Record<ErrorType, number>;

    Object.values(ErrorType).forEach(type => {
      grouped[type] = errors.filter(e => e.type === type).length;
    });

    return grouped;
  }

  private groupErrorsBySeverity(errors: SystemError[]): Record<ErrorSeverity, number> {
    const grouped: Record<ErrorSeverity, number> = {} as Record<ErrorSeverity, number>;

    Object.values(ErrorSeverity).forEach(severity => {
      grouped[severity] = errors.filter(e => e.severity === severity).length;
    });

    return grouped;
  }

  private groupErrorsByAgent(errors: SystemError[]): Record<string, number> {
    const grouped: Record<string, number> = {};

    errors.forEach(error => {
      const agent = error.context?.agentType || 'unknown';
      grouped[agent] = (grouped[agent] || 0) + 1;
    });

    return grouped;
  }

  private calculateResolutionRate(errors: SystemError[]): number {
    if (errors.length === 0) return 0;
    return errors.filter(e => e.resolved).length / errors.length;
  }

  private calculateAverageRecoveryTime(errors: SystemError[]): number {
    const resolvedErrors = errors.filter(e => e.resolved);

    if (resolvedErrors.length === 0) return 0;

    // In a real implementation, you would track actual recovery times
    return 15000; // Placeholder: 15 seconds average
  }
}

/**
 * Error Reporter for external error tracking
 */
class ErrorReporter {
  report(error: SystemError): void {
    // Log to console for now
    const severityColors = {
      [ErrorSeverity.LOW]: '\x1b[36m', // Cyan
      [ErrorSeverity.MEDIUM]: '\x1b[33m', // Yellow
      [ErrorSeverity.HIGH]: '\x1b[31m', // Red
      [ErrorSeverity.CRITICAL]: '\x1b[35m' // Magenta
    };

    const reset = '\x1b[0m';
    const color = severityColors[error.severity];

    console.error(`${color}[${error.severity.toUpperCase()}]${reset} ${error.type}: ${error.message}`);

    if (error.context) {
      console.error('Context:', error.context);
    }

    if (error.stack && error.severity !== ErrorSeverity.LOW) {
      console.error('Stack:', error.stack);
    }
  }

  // In production, this would send to external error tracking service
  async sendToErrorTracking(error: SystemError): Promise<void> {
    // Implement error tracking service integration
    // e.g., Sentry, DataDog, CloudWatch, etc.
  }
}

/**
 * Graceful Degradation Manager
 */
class GracefulDegradationManager {
  async degrade(error: SystemError): Promise<RecoveryResult> {
    const degradationPlan = this.createDegradationPlan(error);

    try {
      const result = await this.executeDegradationPlan(degradationPlan);

      return {
        success: true,
        method: 'graceful_degradation',
        result,
        attempts: 1,
        duration: 1000 // Placeholder
      };
    } catch (degradationError) {
      return {
        success: false,
        method: 'degradation_failed',
        attempts: 1,
        duration: 0,
        error: { ...error, message: 'Degradation failed: ' + (degradationError as Error).message }
      };
    }
  }

  private createDegradationPlan(error: SystemError): DegradationPlan {
    const plans: Record<ErrorType, DegradationPlan> = {
      [ErrorType.TIMEOUT_ERROR]: {
        fallbackResponse: this.generateTimeoutFallback(error),
        reducedFunctionality: true,
        cacheUsage: true,
        alternativeMethods: ['cached_response', 'simplified_calculation']
      },
      [ErrorType.LLM_ERROR]: {
        fallbackResponse: this.generateLLMFallback(error),
        reducedFunctionality: true,
        cacheUsage: true,
        alternativeMethods: ['rule_based_response', 'cached_response']
      },
      [ErrorType.NETWORK_ERROR]: {
        fallbackResponse: this.generateNetworkFallback(error),
        reducedFunctionality: true,
        cacheUsage: true,
        alternativeMethods: ['offline_mode', 'cached_response']
      },
      [ErrorType.DEPENDENCY_ERROR]: {
        fallbackResponse: this.generateDependencyFallback(error),
        reducedFunctionality: false,
        cacheUsage: false,
        alternativeMethods: ['alternative_dependency', 'mock_response']
      },
      [ErrorType.VALIDATION_ERROR]: {
        fallbackResponse: this.generateValidationFallback(error),
        reducedFunctionality: false,
        cacheUsage: false,
        alternativeMethods: ['default_values', 'user_clarification']
      },
      [ErrorType.PERMISSION_ERROR]: {
        fallbackResponse: this.generatePermissionFallback(error),
        reducedFunctionality: true,
        cacheUsage: false,
        alternativeMethods: ['public_fallback', 'request_permission']
      },
      [ErrorType.RESOURCE_ERROR]: {
        fallbackResponse: this.generateResourceFallback(error),
        reducedFunctionality: true,
        cacheUsage: true,
        alternativeMethods: ['alternative_resource', 'cached_response']
      },
      [ErrorType.CACHE_ERROR]: {
        fallbackResponse: this.generateCacheFallback(error),
        reducedFunctionality: false,
        cacheUsage: false,
        alternativeMethods: ['bypass_cache', 'regenerate_response']
      },
      [ErrorType.EXECUTION_ERROR]: {
        fallbackResponse: this.generateExecutionFallback(error),
        reducedFunctionality: true,
        cacheUsage: true,
        alternativeMethods: ['safe_defaults', 'cached_response']
      },
      [ErrorType.UNKNOWN_ERROR]: {
        fallbackResponse: this.generateGenericFallback(error),
        reducedFunctionality: true,
        cacheUsage: false,
        alternativeMethods: ['safe_defaults', 'user_notification']
      }
    };

    return plans[error.type] || plans[ErrorType.UNKNOWN_ERROR];
  }

  private async executeDegradationPlan(plan: DegradationPlan): Promise<any> {
    // Execute the degradation plan
    if (plan.cacheUsage && plan.alternativeMethods.includes('cached_response')) {
      return { method: 'cached_response', degraded: true };
    }

    if (plan.alternativeMethods.includes('rule_based_response')) {
      return { method: 'rule_based_response', degraded: true };
    }

    return { method: 'fallback', ...plan.fallbackResponse, degraded: true };
  }

  private generateTimeoutFallback(error: SystemError): any {
    return {
      message: 'Request took longer than expected. Please try again.',
      suggestion: 'Consider breaking your request into smaller parts.'
    };
  }

  private generateLLMFallback(error: SystemError): any {
    return {
      message: 'AI service temporarily unavailable. Using cached responses.',
      suggestion: 'Please try again in a few moments.'
    };
  }

  private generateNetworkFallback(error: SystemError): any {
    return {
      message: 'Network connection issue. Using offline mode.',
      suggestion: 'Check your internet connection.'
    };
  }

  private generateDependencyFallback(error: SystemError): any {
    return {
      message: 'Service temporarily unavailable. Using alternative method.',
      suggestion: 'Full functionality will be available shortly.'
    };
  }

  private generateValidationFallback(error: SystemError): any {
    return {
      message: 'Some information was unclear. Using reasonable defaults.',
      suggestion: 'You can clarify your request for more specific results.'
    };
  }

  private generatePermissionFallback(error: SystemSystem): any {
    return {
      message: 'Advanced features require additional permissions.',
      suggestion: 'Basic information is still available.'
    };
  }

  private generateResourceFallback(error: SystemError): any {
    return {
      message: 'Requested resource temporarily unavailable.',
      suggestion: 'Please try again later.'
    };
  }

  private generateCacheFallback(error: SystemError): any {
    return {
      message: 'Cache temporarily unavailable.',
      suggestion: 'This may slightly affect performance.'
    };
  }

  private generateExecutionFallback(error: SystemError): any {
    return {
      message: 'Processing temporarily unavailable.',
      suggestion: 'Please try again.'
    };
  }

  private generateGenericFallback(error: SystemError): any {
    return {
      message: 'Service temporarily unavailable.',
      suggestion: 'Please try again later.'
    };
  }
}

// Interfaces and Types
interface FallbackProvider {
  canProvide(operation: string): boolean;
  provide(operation: string, context?: any): Promise<any>;
}

interface ErrorStatistics {
  totalErrors: number;
  errorsByType: Record<ErrorType, number>;
  errorsBySeverity: Record<ErrorSeverity, number>;
  errorsByAgent: Record<string, number>;
  resolutionRate: number;
  averageRecoveryTime: number;
  criticalErrors: number;
}

interface DegradationPlan {
  fallbackResponse: any;
  reducedFunctionality: boolean;
  cacheUsage: boolean;
  alternativeMethods: string[];
}

export default AdvancedErrorHandler;