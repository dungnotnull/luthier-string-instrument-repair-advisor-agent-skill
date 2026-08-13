/**
 * Tool Definitions and Execution Handlers
 * Rich tool definitions with schemas, execution handlers, validation, and graceful fallbacks
 */

export interface ToolSchema {
  type: 'object';
  properties: Record<string, {
    type: string;
    description: string;
    required?: boolean;
    enum?: string[];
    default?: any;
  }>;
  required?: string[];
}

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: 'diagnostic' | 'setup' | 'acoustic' | 'care' | 'triage';
  schema: ToolSchema;
  handler: ToolHandler;
  permissions: string[];
  fallback?: ToolHandler;
  timeout?: number;
  retryAttempts?: number;
}

export type ToolHandler = (input: any, context: ToolContext) => Promise<any>;

export interface ToolContext {
  toolId: string;
  executionId: string;
  timestamp: Date;
  metadata: Record<string, any>;
  permissions: string[];
}

export interface ToolResult {
  success: boolean;
  output?: any;
  error?: Error;
  metadata?: Record<string, any>;
  fallbackUsed?: boolean;
}

/**
 * Tool: Symptom Analyzer
 * Analyzes instrument symptoms and maps to potential causes
 */
export const symptomAnalyzerTool: ToolDefinition = {
  id: 'symptom-analyzer',
  name: 'Symptom Analyzer',
  description: 'Analyzes instrument symptoms and maps to potential causes based on type and location',
  category: 'diagnostic',
  schema: {
    type: 'object',
    properties: {
      symptoms: {
        type: 'array',
        description: 'Array of symptom descriptions',
        required: true
      },
      instrumentType: {
        type: 'string',
        description: 'Type of instrument',
        enum: ['guitar', 'violin', 'cello', 'bass'],
        required: true
      },
      symptomLocation: {
        type: 'string',
        description: 'Where the symptom occurs',
        enum: ['open-strings', 'first-fret', 'middle-register', 'upper-register', 'all-positions', 'position-specific']
      },
      severity: {
        type: 'string',
        description: 'Severity of the issue',
        enum: ['mild', 'moderate', 'severe'],
        default: 'moderate'
      }
    },
    required: ['symptoms', 'instrumentType']
  },
  handler: async (input, context) => {
    // Symptom analysis logic
    const causes: string[] = [];
    const recommendations: string[] = [];

    if (input.symptoms.includes('buzzing')) {
      if (input.symptomLocation === 'open-strings') {
        causes.push('Nut slots too low', 'Worn nut slots', 'Insufficient neck relief');
        recommendations.push('Check nut slot depth', 'Measure neck relief', 'Inspect string wear at nut');
      } else if (input.symptomLocation === 'middle-register') {
        causes.push('Insufficient relief', 'Uneven frets', 'Neck too straight');
        recommendations.push('Measure relief using straightedge', 'Perform fret level check', 'Adjust truss rod if needed');
      } else if (input.symptomLocation === 'upper-register') {
        causes.push('High action', 'Neck angle issues', 'Fret wear');
        recommendations.push('Measure action at 12th fret', 'Check neck angle', 'Inspect fret wear');
      }
    }

    if (input.symptoms.includes('intonation-problems')) {
      causes.push('Saddle position incorrect', 'String compensation insufficient', 'Fret placement issues');
      recommendations.push('Check harmonic vs. fretted 12th fret', 'Verify saddle position', 'Professional assessment if persistent');
    }

    if (input.symptoms.includes('dead-notes')) {
      causes.push('Low fret', 'Worn fret', 'Insufficient fret pressure');
      recommendations.push('Measure fret height relative to neighbors', 'Check fret wear patterns', 'Professional fret dressing if multiple frets');
    }

    return {
      success: true,
      output: {
        analysis: {
          symptoms: input.symptoms,
          location: input.symptomLocation,
          instrumentType: input.instrumentType,
          severity: input.severity
        },
        likelyCauses: causes,
        recommendations: recommendations,
        requiresProfessional: causes.some(cause =>
          cause.includes('Neck angle') ||
          cause.includes('Fret placement') ||
          causes.length > 3
        )
      }
    };
  },
  permissions: ['read.knowledge-base'],
  timeout: 10000,
  retryAttempts: 3
};

/**
 * Tool: Setup Methodology Advisor
 * Provides setup adjustment sequences and procedures
 */
export const setupAdvisorTool: ToolDefinition = {
  id: 'setup-advisor',
  name: 'Setup Methodology Advisor',
  description: 'Provides industry-standard setup adjustment sequences and procedures',
  category: 'setup',
  schema: {
    type: 'object',
    properties: {
      task: {
        type: 'string',
        description: 'The setup task to perform',
        enum: ['adjust-relief', 'adjust-action', 'adjust-nut', 'adjust-intonation', 'full-setup'],
        required: true
      },
      instrumentType: {
        type: 'string',
        description: 'Type of instrument',
        enum: ['guitar-acoustic', 'guitar-electric', 'violin', 'cello', 'bass'],
        required: true
      },
      currentMeasurements: {
        type: 'object',
        description: 'Current measurements if available'
      }
    },
    required: ['task', 'instrumentType']
  },
  handler: async (input, context) => {
    const procedures: string[] = [];
    const tools: string[] = [];

    switch (input.task) {
      case 'adjust-relief':
        procedures.push('Measure current relief using straightedge or feeler gauges');
        procedures.push('Determine adjustment direction based on measurement');
        procedures.push('Make small adjustments (1/8 turn increments)');
        procedures.push('Allow neck to settle (10 minutes minimum)');
        procedures.push('Retest and repeat if needed');
        tools.push('Truss rod wrench', 'Feeler gauges', 'Straightedge');
        break;

      case 'adjust-action':
        procedures.push('Measure current action at 12th fret');
        procedures.push('Identify adjustment points (saddle/bridge)');
        procedures.push('Make adjustments in small increments');
        procedures.push('Test playability across all positions');
        tools.push('Action ruler', 'Appropriate wrench/screwdriver');
        break;

      case 'full-setup':
        procedures.push('Evaluate current state (measure action, relief, intonation)');
        procedures.push('Adjust relief (truss rod) if needed');
        procedures.push('Adjust action at saddle/bridge');
        procedures.push('Adjust nut slot depth if first-fret issues exist');
        procedures.push('Set intonation at bridge');
        procedures.push('Verify playability across all positions/strings');
        tools.push('Feeler gauges', 'Action ruler', 'Tuner', 'Truss rod wrench', 'Screwdriver set');
        break;
    }

    return {
      success: true,
      output: {
        task: input.task,
        instrumentType: input.instrumentType,
        procedures: procedures,
        requiredTools: tools,
        safetyNotes: [
          'Make adjustments gradually',
          'Wait for neck to settle after truss rod adjustments',
          'Never force a stuck truss rod',
          'If uncertain, consult professional luthier'
        ],
        referenceDocuments: ['references/setup-methodology.md']
      }
    };
  },
  permissions: ['read.knowledge-base'],
  timeout: 15000
};

/**
 * Tool: Tonewood Analyzer
 * Analyzes tonewood characteristics and acoustic properties
 */
export const tonewoodAnalyzerTool: ToolDefinition = {
  id: 'tonewood-analyzer',
  name: 'Tonewood Analyzer',
  description: 'Analyzes tonewood characteristics and acoustic properties for tone guidance',
  category: 'acoustic',
  schema: {
    type: 'object',
    properties: {
      woodType: {
        type: 'string',
        description: 'Type of wood to analyze',
        required: true
      },
      component: {
        type: 'string',
        description: 'Component of the instrument',
        enum: ['top', 'back-sides', 'fretboard', 'bridge', 'nut'],
        required: true
      },
      playingStyle: {
        type: 'string',
        description: 'Playing style for context',
        enum: ['fingerstyle', 'strumming', 'flatpicking', 'classical', 'bluegrass', 'jazz', 'rock']
      }
    },
    required: ['woodType', 'component']
  },
  handler: async (input, context) => {
    const characteristics = {
      density: '',
      damping: '',
      toneProfile: [] as string[],
      applications: [] as string[],
      tradeoffs: [] as string[]
    };

    // Wood type analysis
    switch (input.woodType.toLowerCase()) {
      case 'sitka spruce':
      case 'engelmann spruce':
      case 'adirondack spruce':
        characteristics.density = 'Medium-Low';
        characteristics.damping = 'Low';
        characteristics.toneProfile = ['Clear', 'Articulate', 'Strong fundamentals'];
        characteristics.applications = ['Bluegrass', 'Flatpicking', 'Strong playing'];
        characteristics.tradeoffs = ['Can be bright for some players', 'Adirondack is expensive'];
        break;

      case 'western red cedar':
        characteristics.density = 'Low';
        characteristics.damping = 'Medium';
        characteristics.toneProfile = ['Warm', 'Mellow', 'Quick response'];
        characteristics.applications = ['Fingerstyle', 'Classical', 'Lighter playing'];
        characteristics.tradeoffs = ['Lower headroom', 'Distorts earlier under strong attack'];
        break;

      case 'indian rosewood':
      case 'brazilian rosewood':
        characteristics.density = 'Very High';
        characteristics.damping = 'Low';
        characteristics.toneProfile = ['Complex overtones', 'Bell-like', 'Deep bass'];
        characteristics.applications = ['All-around', 'Versatile', 'Many styles'];
        characteristics.tradeoffs = ['Can be dark/boomy for some players', 'Brazilian is endangered/expensive'];
        break;

      case 'mahogany':
        characteristics.density = 'Medium';
        characteristics.damping = 'Medium';
        characteristics.toneProfile = ['Warm', 'Focused', 'Strong midrange'];
        characteristics.applications = ['Blues', 'Folk', 'Singer-songwriter', 'Recording'];
        characteristics.tradeoffs = ['Less complexity than rosewood'];
        break;

      case 'maple':
        characteristics.density = 'Very High';
        characteristics.damping = 'Very Low';
        characteristics.toneProfile = ['Bright', 'Clear', 'Immediate', 'Strong fundamentals'];
        characteristics.applications = ['Country', 'Rock', 'Flatpicking', 'Cutting through mix'];
        characteristics.tradeoffs = ['Can be bright/harsh for some players'];
        break;

      case 'ebony':
        characteristics.density = 'Very High';
        characteristics.damping = 'Low';
        characteristics.toneProfile = ['Clear attack', 'Bright', 'Articulate'];
        characteristics.applications = ['Premium instruments', 'Most styles'];
        characteristics.tradeoffs = ['Expensive', 'Sustainability concerns'];
        break;

      default:
        return {
          success: false,
          error: new Error(`Unknown wood type: ${input.woodType}`)
        };
    }

    return {
      success: true,
      output: {
        woodType: input.woodType,
        component: input.component,
        characteristics,
        playingStyleContext: input.playingStyle,
        recommendations: [
          `Consider ${input.woodType} for ${input.component} if you want ${characteristics.toneProfile.join(', ')}`,
          `Best for: ${characteristics.applications.join(', ')}`,
          `Trade-offs: ${characteristics.tradeoffs.join(', ')}`
        ],
        referenceDocuments: ['references/tonewood-acoustics.md']
      }
    };
  },
  permissions: ['read.knowledge-base'],
  timeout: 10000
};

/**
 * Tool: Environmental Care Advisor
 * Provides guidance on humidity control and instrument care
 */
export const environmentalCareTool: ToolDefinition = {
  id: 'environmental-care-advisor',
  name: 'Environmental Care Advisor',
  description: 'Provides guidance on humidity control and environmental care for wooden instruments',
  category: 'care',
  schema: {
    type: 'object',
    properties: {
      concern: {
        type: 'string',
        description: 'Environmental concern or question',
        enum: ['humidity-control', 'temperature', 'storage', 'maintenance', 'crack-prevention'],
        required: true
      },
      currentConditions: {
        type: 'object',
        description: 'Current environmental conditions if available',
        properties: {
          humidity: { type: 'number' },
          temperature: { type: 'number' }
        }
      },
      instrumentValue: {
        type: 'string',
        description: 'Approximate value tier of instrument',
        enum: ['student', 'intermediate', 'professional', 'vintage', 'high-value']
      }
    },
    required: ['concern']
  },
  handler: async (input, context) => {
    const recommendations: string[] = [];
    const actions: string[] = [];
    const warnings: string[] = [];

    switch (input.concern) {
      case 'humidity-control':
        recommendations.push('Ideal relative humidity: 45-55% RH');
        recommendations.push('Acceptable range: 40-60% RH');
        recommendations.push('Monitor with digital hygrometer in instrument case');

        if (input.currentConditions?.humidity) {
          const rh = input.currentConditions.humidity;
          if (rh < 40) {
            warnings.push('Current humidity is too low - risk of cracks');
            actions.push('Use case humidification system (humidipak, sponge system)');
            actions.push('Room humidifier helps but case control is essential');
          } else if (rh > 60) {
            warnings.push('Current humidity is too high - risk of glue softening');
            actions.push('Use dehumidifier in storage area');
            actions.push('Desiccants in case');
            actions.push('Air conditioning helps stabilize');
          } else {
            recommendations.push('Current humidity is within acceptable range');
          }
        }

        recommendations.push('Check humidity levels weekly');
        recommendations.push('Allow 15-30 minutes acclimation when moving between environments');
        break;

      case 'storage':
        recommendations.push('Case storage provides best humidity control and protection');
        recommendations.push('Wall hangers are good for stable environments');
        recommendations.push('Avoid attics, basements, and exterior walls');
        recommendations.push('Long-term storage: clean thoroughly, loosen strings slightly, use case humidity control');
        break;

      case 'crack-prevention':
        recommendations.push('Maintain stable 40-60% RH');
        recommendations.push('Use case when not playing');
        recommendations.push('Professional setup annually');
        recommendations.push('Address loose braces immediately');

        if (input.instrumentValue === 'vintage' || input.instrumentValue === 'high-value') {
          warnings.push('Vintage and high-value instruments require professional monitoring');
          actions.push('Professional inspection recommended annually');
        }
        break;
    }

    return {
      success: true,
      output: {
        concern: input.concern,
        currentConditions: input.currentConditions,
        recommendations,
        actions,
        warnings,
        emergencyProcedures: {
          afterDrop: 'Visual inspection, play test, professional assessment even if no visible damage',
          afterExtremeExposure: 'Gradual return to stable environment, don\'t force tuning if instrument won\'t cooperate',
          whenCrackAppears: 'Humidify gently if from dry conditions, professional repair needed, photograph for documentation'
        },
        referenceDocuments: ['references/environmental-care.md']
      }
    };
  },
  permissions: ['read.knowledge-base'],
  timeout: 10000
};

/**
 * Tool: Structural Triage Advisor
 * Provides triage framework for structural issues
 */
export const structuralTriageTool: ToolDefinition = {
  id: 'structural-triage-advisor',
  name: 'Structural Triage Advisor',
  description: 'Provides triage framework and professional referral guidance for structural issues',
  category: 'triage',
  schema: {
    type: 'object',
    properties: {
      issueType: {
        type: 'string',
        description: 'Type of structural issue',
        enum: ['crack', 'bridge-lifting', 'neck-angle', 'separation', 'warping', 'unknown'],
        required: true
      },
      stability: {
        type: 'string',
        description: 'Stability of the issue',
        enum: ['stable', 'unstable', 'worsening', 'uncertain'],
        required: true
      },
      instrumentValue: {
        type: 'string',
        description: 'Value category of instrument',
        enum: ['student', 'intermediate', 'professional', 'vintage', 'high-value'],
        required: true
      },
      onset: {
        type: 'string',
        description: 'When the issue appeared or was noticed'
      }
    },
    required: ['issueType', 'stability', 'instrumentValue']
  },
  handler: async (input, context) => {
    let classification = 'class-a';
    const recommendations: string[] = [];
    const urgency = 'routine';
    let requiresProfessional = false;

    // Assess stability
    if (input.stability === 'unstable' || input.stability === 'worsening') {
      requiresProfessional = true;
      classification = 'class-c';
    }

    // Assess instrument value
    if (input.instrumentValue === 'vintage' || input.instrumentValue === 'high-value') {
      requiresProfessional = true;
      urgency = 'urgent';
      recommendations.push('Vintage and high-value instruments require professional assessment for any structural issue');
    }

    // Assess issue type
    switch (input.issueType) {
      case 'crack':
        if (input.instrumentValue === 'vintage' || input.instrumentValue === 'high-value') {
          classification = 'class-d';
          urgency = 'emergency';
          recommendations.push('Stop playing immediately');
          recommendations.push('Document thoroughly with photos');
          recommendations.push('Professional repair required immediately');
        } else {
          requiresProfessional = true;
          classification = 'class-c';
          recommendations.push('Professional assessment recommended');
          recommendations.push('Monitor for changes if professional assessment delayed');
        }
        break;

      case 'bridge-lifting':
        classification = 'class-d';
        urgency = 'emergency';
        requiresProfessional = true;
        recommendations.push('Stop playing immediately');
        recommendations.push('Bridge lifting indicates serious structural issue');
        recommendations.push('Professional repair required immediately');
        break;

      case 'neck-angle':
        classification = 'class-c';
        urgency = 'urgent';
        requiresProfessional = true;
        recommendations.push('Neck angle issues require professional assessment');
        recommendations.push('May indicate neck reset or other structural repair needed');
        break;

      case 'separation':
      case 'warping':
        classification = 'class-c';
        urgency = 'urgent';
        requiresProfessional = true;
        recommendations.push('Structural issues require professional assessment');
        recommendations.push('Address promptly to prevent worsening');
        break;
    }

    return {
      success: true,
      output: {
        issueType: input.issueType,
        stability: input.stability,
        instrumentValue: input.instrumentValue,
        classification,
        urgency,
        requiresProfessional,
        recommendations,
        monitoringGuidance: classification === 'class-a' ? [
          'Document with photos and measurements',
          'Monitor monthly for changes',
          'Maintain appropriate humidity',
          'Professional inspection annually'
        ] : [
          'Document symptoms thoroughly',
          'Stop playing if issue worsens',
          'Follow professional recommendations'
        ],
        nextSteps: requiresProfessional ? [
          'Contact professional luthier',
          'Document issue with photos',
          'Avoid playing until assessed'
        ] : [
          'Continue monitoring',
          'Maintain appropriate environment',
          'Professional inspection if changes occur'
        ],
        referenceDocuments: ['references/structural-triage.md']
      }
    };
  },
  permissions: ['read.knowledge-base'],
  timeout: 10000
};

/**
 * Tool Registry
 */
export const toolRegistry: Map<string, ToolDefinition> = new Map([
  ['symptom-analyzer', symptomAnalyzerTool],
  ['setup-advisor', setupAdvisorTool],
  ['tonewood-analyzer', tonewoodAnalyzerTool],
  ['environmental-care-advisor', environmentalCareTool],
  ['structural-triage-advisor', structuralTriageTool]
]);

/**
 * Get tool by ID
 */
export function getTool(toolId: string): ToolDefinition | undefined {
  return toolRegistry.get(toolId);
}

/**
 * List all available tools
 */
export function listTools(): ToolDefinition[] {
  return Array.from(toolRegistry.values());
}

/**
 * List tools by category
 */
export function listToolsByCategory(category: string): ToolDefinition[] {
  return listTools().filter(tool => tool.category === category);
}

/**
 * Execute tool with error handling and fallback
 */
export async function executeTool(toolId: string, input: any, context: ToolContext): Promise<ToolResult> {
  const tool = getTool(toolId);

  if (!tool) {
    return {
      success: false,
      error: new Error(`Tool not found: ${toolId}`)
    };
  }

  // Validate input against schema
  if (tool.schema.required) {
    for (const field of tool.schema.required) {
      if (!input[field]) {
        return {
          success: false,
          error: new Error(`Required field missing: ${field}`)
        };
      }
    }
  }

  try {
    // Execute with timeout
    const timeout = tool.timeout || 10000;
    const result = await Promise.race([
      tool.handler(input, context),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Tool execution timeout')), timeout)
      )
    ]);

    return {
      success: true,
      output: result,
      metadata: {
        toolId,
        executionTime: Date.now() - context.timestamp.getTime()
      }
    };
  } catch (error) {
    // Try fallback if available
    if (tool.fallback) {
      try {
        const fallbackResult = await tool.fallback(input, context);
        return {
          success: true,
          output: fallbackResult,
          fallbackUsed: true,
          metadata: { originalError: (error as Error).message }
        };
      } catch (fallbackError) {
        return {
          success: false,
          error: fallbackError as Error,
          fallbackUsed: true
        };
      }
    }

    return {
      success: false,
      error: error as Error
    };
  }
}

export default {
  symptomAnalyzerTool,
  setupAdvisorTool,
   tonewoodAnalyzerTool,
  environmentalCareTool,
  structuralTriageTool,
  toolRegistry,
  getTool,
  listTools,
  listToolsByCategory,
  executeTool
};
