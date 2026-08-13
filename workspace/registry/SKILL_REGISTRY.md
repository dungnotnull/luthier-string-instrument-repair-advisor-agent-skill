# Skill Registry Documentation

## Overview

The Skill Registry is a centralized system for managing, registering, resolving, executing, and validating skills within the Luthier String Instrument Repair Advisor. This registry provides a flexible, modular architecture for skill lifecycle management.

## Registry Architecture

### Core Components

```typescript
interface SkillRegistry {
  // Registration
  register(skill: SkillDefinition): void;
  unregister(skillId: string): void;
  getSkill(skillId: string): SkillDefinition | undefined;
  listSkills(): SkillDefinition[];
  
  // Resolution
  resolve(context: ExecutionContext): SkillDefinition[];
  resolveByTrigger(triggerPhrase: string): SkillDefinition[];
  resolveByCapability(capability: string): SkillDefinition[];
  
  // Execution
  execute(skillId: string, input: any): Promise<ExecutionResult>;
  validate(skillId: string, input: any): ValidationResult;
  
  // Lifecycle
  on(event: SkillEvent, handler: EventHandler): void;
  emit(event: SkillEvent, data: any): void;
}
```

### Skill Definition Schema

```typescript
interface SkillDefinition {
  id: string;
  name: string;
  description: string;
  version: string;
  
  // Metadata
  author?: string;
  tags: string[];
  category: string;
  
  // Execution
  handler: SkillHandler;
  schema: InputOutputSchema;
  
  // Dependencies
  dependencies: string[];
  tools: ToolDefinition[];
  
  // Lifecycle
  hooks: SkillHooks;
  
  // Validation
  validators: Validator[];
  
  // Configuration
  config: SkillConfig;
}

interface InputOutputSchema {
  input: JSONSchema;
  output: JSONSchema;
  context?: JSONSchema;
}
```

## Registration Process

### 1. Skill Registration

Skills are registered through the registry's `register` method:

```typescript
const diagnosticSkill: SkillDefinition = {
  id: 'luthier.diagnostic',
  name: 'Symptom-Based Diagnostic',
  description: 'Diagnoses playability issues through symptom-based reasoning',
  version: '1.0.0',
  tags: ['diagnostic', 'playability', 'symptom-based'],
  category: 'diagnosis',
  handler: diagnosticHandler,
  schema: {
    input: {
      type: 'object',
      properties: {
        symptoms: { type: 'array', items: { type: 'string' } },
        instrumentType: { type: 'string', enum: ['guitar', 'violin', 'cello', 'bass'] },
        severity: { type: 'string', enum: ['mild', 'moderate', 'severe'] }
      },
      required: ['symptoms', 'instrumentType']
    },
    output: {
      type: 'object',
      properties: {
        diagnosis: { type: 'string' },
        likelyCauses: { type: 'array', items: { type: 'string' } },
        recommendations: { type: 'array', items: { type: 'string' } },
        requiresProfessional: { type: 'boolean' }
      }
    }
  },
  dependencies: ['luthier.knowledge-base'],
  tools: ['symptom-analyzer', 'cause-mapper'],
  hooks: {
    beforeExecution: [logExecutionStart],
    afterExecution: [logExecutionEnd, updateMetrics],
    onError: [handleError]
  },
  validators: [inputSchemaValidator, contextValidator]
};

registry.register(diagnosticSkill);
```

### 2. Skill Resolution

The registry resolves appropriate skills based on:

- **Trigger Phrases**: User input matching skill descriptions
- **Capabilities**: Required functionality
- **Context**: Current execution context
- **Dependencies**: Available prerequisite skills

```typescript
// Resolve by trigger phrase
const skills = registry.resolveByTrigger('guitar buzzing at 12th fret');

// Resolve by capability
const diagnosticSkills = registry.resolveByCapability('diagnosis');

// Full context resolution
const resolved = registry.resolve({
  userInput: 'my guitar buzzes when I fret',
  context: { instrument: 'guitar' },
  availableTools: ['symptom-analyzer']
});
```

### 3. Execution Pipeline

```typescript
// Execute skill with validation
const result = await registry.execute('luthier.diagnostic', {
  symptoms: ['buzzing at high frets'],
  instrumentType: 'guitar',
  severity: 'moderate'
});

// Result includes:
interface ExecutionResult {
  success: boolean;
  output: any;
  metadata: {
    executionTime: number;
    tokensUsed: number;
    skillVersion: string;
  };
  errors?: Error[];
}
```

## Skill Lifecycle Management

### Lifecycle Hooks

```typescript
interface SkillHooks {
  beforeRegistration?: (skill: SkillDefinition) => void;
  afterRegistration?: (skill: SkillDefinition) => void;
  beforeExecution?: (input: any, context: ExecutionContext) => void;
  afterExecution?: (output: any, context: ExecutionContext) => void;
  onError?: (error: Error, context: ExecutionContext) => void;
  beforeUnregistration?: (skillId: string) => void;
}
```

### Event System

```typescript
// Available events
enum SkillEvent {
  REGISTERED = 'skill.registered',
  UNREGISTERED = 'skill.unregistered',
  RESOLVED = 'skill.resolved',
  EXECUTING = 'skill.executing',
  COMPLETED = 'skill.completed',
  FAILED = 'skill.failed',
  VALIDATED = 'skill.validated'
}

// Event handling
registry.on(SkillEvent.COMPLETED, (data) => {
  updatePerformanceMetrics(data);
});

registry.emit(SkillEvent.COMPLETED, {
  skillId: 'luthier.diagnostic',
  executionTime: 1500,
  success: true
});
```

## Validation System

### Input Validation

```typescript
interface Validator {
  name: string;
  validate(input: any, schema: JSONSchema): ValidationResult;
}

interface ValidationResult {
  valid: boolean;
  errors?: ValidationError[];
  warnings?: ValidationWarning[];
}

// Example validator
const schemaValidator: Validator = {
  name: 'schema-validator',
  validate: (input, schema) => {
    // JSON Schema validation implementation
    return validateAgainstSchema(input, schema);
  }
};
```

### Output Validation

```typescript
// Validate output against schema
const result = await registry.execute('luthier.diagnostic', input);
const validation = registry.validateOutput('luthier.diagnostic', result.output);

if (!validation.valid) {
  console.error('Output validation failed:', validation.errors);
}
```

## Tool System Integration

### Tool Definition

```typescript
interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  handler: ToolHandler;
  schema: JSONSchema;
  permissions: string[];
}

// Skills declare required tools
const diagnosticSkill: SkillDefinition = {
  // ... other properties
  tools: [
    {
      id: 'symptom-analyzer',
      name: 'Symptom Analyzer',
      description: 'Analyzes symptoms and maps to causes',
      handler: symptomAnalyzerHandler,
      schema: { /* ... */ },
      permissions: ['read.knowledge-base']
    }
  ]
};
```

### Tool Invocation

```typescript
// Skills can invoke tools during execution
class SkillExecutionContext {
  invokeTool(toolId: string, input: any): Promise<any> {
    const tool = this.getTool(toolId);
    return tool.handler(input, this);
  }
}
```

## Modular Skill Architecture

### Skill Hierarchy

```
luthier-advisor/ (root)
├── diagnostic/ (sub-agent)
│   ├── symptom-analysis
│   ├── cause-mapping
│   └── triage
├── setup/ (sub-agent)
│   ├── adjustment-sequences
│   ├── measurement-guides
│   └── verification
├── acoustic-science/ (sub-agent)
│   ├── tonewood-analysis
│   ├── bracing-patterns
│   └── resonance-principles
└── care/ (sub-agent)
    ├── humidity-control
    ├── maintenance-routines
    └── emergency-procedures
```

### Skill Composition

```typescript
// Composite skill that orchestrates sub-skills
const comprehensiveDiagnostic: SkillDefinition = {
  id: 'luthier.comprehensive-diagnostic',
  name: 'Comprehensive Instrument Diagnostic',
  description: 'Complete diagnostic workflow',
  handler: async (input, context) => {
    // Execute sub-skills in sequence
    const symptomResult = await context.invokeSkill('diagnostic.symptom-analysis', input);
    const causeResult = await context.invokeSkill('diagnostic.cause-mapping', symptomResult);
    const triageResult = await context.invokeSkill('diagnostic.triage', causeResult);
    
    return aggregateResults(symptomResult, causeResult, triageResult);
  },
  dependencies: ['diagnostic.symptom-analysis', 'diagnostic.cause-mapping', 'diagnostic.triage']
};
```

## Error Handling and Recovery

### Error Categories

```typescript
enum ErrorType {
  VALIDATION_ERROR = 'validation.error',
  EXECUTION_ERROR = 'execution.error',
  DEPENDENCY_ERROR = 'dependency.error',
  TIMEOUT_ERROR = 'timeout.error',
  PERMISSION_ERROR = 'permission.error'
}

interface ErrorRecoveryStrategy {
  type: ErrorType;
  recover: (error: Error, context: ExecutionContext) => Promise<any>;
}

// Example recovery strategies
const recoveryStrategies: ErrorRecoveryStrategy[] = [
  {
    type: ErrorType.TIMEOUT_ERROR,
    recover: async (error, context) => {
      // Retry with extended timeout
      return context.retry({ timeout: context.timeout * 2 });
    }
  },
  {
    type: ErrorType.DEPENDENCY_ERROR,
    recover: async (error, context) => {
      // Suggest alternative skill
      return context.suggestAlternative(error.dependencyId);
    }
  }
];
```

### Graceful Degradation

```typescript
// Fallback mechanisms
interface SkillConfig {
  fallbackStrategy?: 'continue' | 'fail' | 'suggest-alternative';
  fallbackSkill?: string;
  maxRetries?: number;
  timeout?: number;
}

// Example: Continue with partial results
const config: SkillConfig = {
  fallbackStrategy: 'continue',
  maxRetries: 3,
  timeout: 30000
};
```

## Performance Monitoring

### Metrics Collection

```typescript
interface SkillMetrics {
  skillId: string;
  executionCount: number;
  averageExecutionTime: number;
  successRate: number;
  errorRate: number;
  averageTokensUsed: number;
  lastExecution: Date;
}

// Metrics tracking
registry.on(SkillEvent.COMPLETED, (data) => {
  metrics.record({
    skillId: data.skillId,
    executionTime: data.executionTime,
    success: data.success,
    tokensUsed: data.tokensUsed
  });
});
```

### Performance Optimization

```typescript
// Caching strategy
interface CacheStrategy {
  enabled: boolean;
  ttl: number; // Time to live in milliseconds
  maxSize: number;
  keyGenerator: (input: any) => string;
}

// Example cache configuration
const cacheStrategy: CacheStrategy = {
  enabled: true,
  ttl: 300000, // 5 minutes
  maxSize: 100,
  keyGenerator: (input) => JSON.stringify(input)
};
```

## Registry Configuration

### Configuration Schema

```typescript
interface RegistryConfig {
  skills: {
    autoDiscovery: boolean;
    directories: string[];
    excludePatterns: string[];
  };
  validation: {
    strictMode: boolean;
    enableSchemaValidation: boolean;
    enableDependencyValidation: boolean;
  };
  execution: {
    defaultTimeout: number;
    maxRetries: number;
    enableCaching: boolean;
    cacheStrategy: CacheStrategy;
  };
  monitoring: {
    enableMetrics: boolean;
    enableLogging: boolean;
    logLevel: 'debug' | 'info' | 'warn' | 'error';
  };
}
```

### Default Configuration

```typescript
const defaultConfig: RegistryConfig = {
  skills: {
    autoDiscovery: true,
    directories: ['./workspace/registered-skills'],
    excludePatterns: ['*.test.ts', '*.spec.ts']
  },
  validation: {
    strictMode: false,
    enableSchemaValidation: true,
    enableDependencyValidation: true
  },
  execution: {
    defaultTimeout: 30000,
    maxRetries: 3,
    enableCaching: true,
    cacheStrategy: {
      enabled: true,
      ttl: 300000,
      maxSize: 100,
      keyGenerator: (input) => JSON.stringify(input)
    }
  },
  monitoring: {
    enableMetrics: true,
    enableLogging: true,
    logLevel: 'info'
  }
};
```

## Usage Examples

### Basic Usage

```typescript
// Initialize registry
const registry = new SkillRegistry(defaultConfig);

// Register skills
registry.register(diagnosticSkill);
registry.register(setupSkill);
registry.register(acousticSkill);

// Resolve and execute
const skills = registry.resolveByTrigger('guitar buzzing at 12th fret');
if (skills.length > 0) {
  const result = await registry.execute(skills[0].id, input);
  console.log(result.output);
}
```

### Advanced Usage with Hooks

```typescript
// Register custom hooks
registry.hooks.beforeExecution.push((input, context) => {
  console.log(`Executing skill ${context.skillId} with input:`, input);
});

registry.hooks.afterExecution.push((output, context) => {
  metrics.recordExecution(context.skillId, context.executionTime);
});

// Execute with hooks
const result = await registry.execute('luthier.diagnostic', input);
```

### Error Recovery

```typescript
try {
  const result = await registry.execute('luthier.diagnostic', input);
} catch (error) {
  if (error.type === ErrorType.DEPENDENCY_ERROR) {
    // Attempt recovery
    const alternative = await registry.suggestAlternative(error.dependencyId);
    const result = await registry.execute(alternative.id, input);
  }
}
```

## Best Practices

1. **Skill Design**: Keep skills focused and single-purpose
2. **Schema Validation**: Always define input/output schemas
3. **Error Handling**: Implement comprehensive error recovery
4. **Documentation**: Document all skills and their capabilities
5. **Testing**: Test skills independently and in composition
6. **Monitoring**: Track performance metrics for optimization
7. **Versioning**: Use semantic versioning for skill updates
8. **Dependencies**: Minimize and explicitly declare dependencies

## Extension Points

The registry is designed to be extensible:

- **Custom Resolvers**: Implement custom resolution strategies
- **Plugin System**: Add custom validators, tools, and handlers
- **Event Listeners**: Extend event handling for custom workflows
- **Storage Backends**: Plug in different storage mechanisms for skill persistence
- **Monitoring Integrations**: Connect to external monitoring systems

This registry provides a robust foundation for managing complex skill ecosystems while maintaining flexibility for future enhancements.
