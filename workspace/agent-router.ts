/**
 * Sophisticated Agent Routing System with Chain-of-Thought Reasoning
 * Production-grade routing with specialized sub-agents and decision trees
 */

export interface AgentRoute {
  agentType: 'diagnostic' | 'setup' | 'acoustic' | 'care' | 'triage' | 'general';
  confidence: number;
  reasoning: string[];
  subAgents?: string[];
  estimatedComplexity: 'simple' | 'moderate' | 'complex';
  estimatedTime: number; // in seconds
}

export interface RoutingContext {
  userInput: string;
  conversationHistory: string[];
  instrumentContext?: {
    type: string;
    value: 'student' | 'intermediate' | 'professional' | 'vintage';
    age?: number;
  };
  previousRoutes?: AgentRoute[];
  userSkillLevel?: 'beginner' | 'intermediate' | 'advanced';
  urgencyLevel?: 'routine' | 'important' | 'urgent' | 'emergency';
}

export interface ChainOfThought {
  stepNumber: number;
  stepType: 'analysis' | 'classification' | 'inference' | 'verification';
  description: string;
  conclusion: string;
  confidence: number;
  evidence: string[];
}

export class AgentRouter {
  private routeHistory: Map<string, AgentRoute[]>;
  private decisionTree: DecisionTree;
  private reasoningEngine: ReasoningEngine;

  constructor() {
    this.routeHistory = new Map();
    this.decisionTree = new DecisionTree();
    this.reasoningEngine = new ReasoningEngine();
  }

  /**
   * Primary routing method with chain-of-thought reasoning
   */
  async route(context: RoutingContext): Promise<AgentRoute> {
    const chainOfThought = await this.reasoningEngine.generateChainOfThought(context);
    const route = this.executeRoutingDecision(chainOfThought, context);

    // Store routing history for learning and improvement
    this.storeRoutingHistory(context.userInput, route, chainOfThought);

    return route;
  }

  /**
   * Execute routing decision based on chain of thought
   */
  private executeRoutingDecision(chain: ChainOfThought[], context: RoutingContext): AgentRoute {
    const finalReasoning = chain[chain.length - 1];
    const agentType = this.determineAgentType(finalReasoning, context);
    const subAgents = this.selectSubAgents(agentType, context);
    const complexity = this.assessComplexity(chain, context);

    return {
      agentType,
      confidence: this.calculateConfidence(chain),
      reasoning: chain.map(c => c.description),
      subAgents,
      estimatedComplexity: complexity,
      estimatedTime: this.estimateExecutionTime(complexity, agentType)
    };
  }

  /**
   * Determine primary agent type from reasoning chain
   */
  private determineAgentType(finalReasoning: ChainOfThought, context: RoutingContext): AgentRoute['agentType'] {
    const conclusion = finalReasoning.conclusion.toLowerCase();

    // Emergency triage routing
    if (this.isEmergency(context, conclusion)) {
      return 'triage';
    }

    // Structural issue detection
    if (this.hasStructuralConcerns(conclusion)) {
      return 'triage';
    }

    // Diagnostic routing
    if (this.isDiagnosticRequest(conclusion)) {
      return 'diagnostic';
    }

    // Setup guidance routing
    if (this.isSetupRequest(conclusion)) {
      return 'setup';
    }

    // Acoustic/tone routing
    if (this.isAcousticInquiry(conclusion)) {
      return 'acoustic';
    }

    // Care and maintenance routing
    if (this.isCareRequest(conclusion)) {
      return 'care';
    }

    return 'general';
  }

  /**
   * Select appropriate sub-agents for enhanced routing
   */
  private selectSubAgents(agentType: AgentRoute['agentType'], context: RoutingContext): string[] {
    const subAgentMap: Record<AgentRoute['agentType'], string[]> = {
      'diagnostic': [
        'symptom-analyzer',
        'cause-mapper',
        'severity-assessor',
        'recommendation-engine'
      ],
      'setup': [
        'measurement-advisor',
        'procedure-guide',
        'safety-checker',
        'verifier'
      ],
      'acoustic': [
        'wood-analyzer',
        'tone-evaluator',
        'material-scientist',
        'acoustic-modeler'
      ],
      'care': [
        'humidity-specialist',
        'maintenance-planner',
        'prevention-advisor',
        'environment-monitor'
      ],
      'triage': [
        'structural-assessor',
        'urgency-evaluator',
        'referral-coordinator',
        'documentation-specialist'
      ],
      'general': [
        'knowledge-base',
        'context-analyzer',
        'response-formatter'
      ]
    };

    // Select sub-agents based on context and urgency
    let selectedSubAgents = subAgentMap[agentType];

    // Add urgency-specific sub-agents
    if (context.urgencyLevel === 'urgent' || context.urgencyLevel === 'emergency') {
      selectedSubAgents = [...selectedSubAgents, 'emergency-handler', 'escalation-manager'];
    }

    // Add skill-level appropriate sub-agents
    if (context.userSkillLevel === 'beginner') {
      selectedSubAgents = [...selectedSubAgents, 'beginner-guide', 'explanation-simplifier'];
    } else if (context.userSkillLevel === 'advanced') {
      selectedSubAgents = [...selectedSubAgents, 'technical-advisor', 'research-citer'];
    }

    return selectedSubAgents;
  }

  /**
   * Assess complexity of the request
   */
  private assessComplexity(chain: ChainOfThought[], context: RoutingContext): 'simple' | 'moderate' | 'complex' {
    const indicators = {
      simple: 0,
      moderate: 0,
      complex: 0
    };

    // Analyze reasoning chain
    chain.forEach(step => {
      if (step.stepType === 'analysis') {
        indicators.complex += step.evidence.length > 2 ? 1 : 0;
      }
      if (step.stepType === 'inference') {
        indicators.moderate += 1;
      }
      if (step.stepType === 'verification') {
        indicators.complex += 1;
      }
    });

    // Context complexity
    if (context.instrumentContext?.value === 'vintage' || context.instrumentContext?.value === 'professional') {
      indicators.complex += 2;
    }

    if (context.urgencyLevel === 'emergency') {
      indicators.complex += 3;
    }

    // Determine overall complexity
    if (indicators.complex >= 3) return 'complex';
    if (indicators.moderate >= 2 || indicators.complex >= 1) return 'moderate';
    return 'simple';
  }

  /**
   * Calculate confidence from reasoning chain
   */
  private calculateConfidence(chain: ChainOfThought[]): number {
    if (chain.length === 0) return 0.5;

    const averageConfidence = chain.reduce((sum, step) => sum + step.confidence, 0) / chain.length;
    const chainStrength = Math.min(chain.length / 5, 1); // More steps = more confident

    return (averageConfidence * 0.7) + (chainStrength * 0.3);
  }

  /**
   * Estimate execution time based on complexity and agent type
   */
  private estimateExecutionTime(complexity: 'simple' | 'moderate' | 'complex', agentType: AgentRoute['agentType']): number {
    const baseTimes: Record<AgentRoute['agentType'], number> = {
      'diagnostic': 15,
      'setup': 10,
      'acoustic': 8,
      'care': 5,
      'triage': 20,
      'general': 7
    };

    const complexityMultipliers = {
      'simple': 1.0,
      'moderate': 1.5,
      'complex': 2.5
    };

    return baseTimes[agentType] * complexityMultipliers[complexity];
  }

  /**
   * Helper methods for classification
   */
  private isEmergency(context: RoutingContext, conclusion: string): boolean {
    const emergencyIndicators = ['crack', 'bridge lift', 'collapse', 'emergency', 'urgent'];
    return context.urgencyLevel === 'emergency' ||
           emergencyIndicators.some(indicator => conclusion.includes(indicator));
  }

  private hasStructuralConcerns(conclusion: string): boolean {
    const structuralIndicators = ['crack', 'bridge', 'neck angle', 'separation', 'warp', 'structural'];
    return structuralIndicators.some(indicator => conclusion.includes(indicator));
  }

  private isDiagnosticRequest(conclusion: string): boolean {
    const diagnosticIndicators = ['buzzing', 'rattle', 'dead note', 'intonation', 'action', 'symptom', 'diagnos'];
    return diagnosticIndicators.some(indicator => conclusion.includes(indicator));
  }

  private isSetupRequest(conclusion: string): boolean {
    const setupIndicators = ['setup', 'adjust', 'truss rod', 'relief', 'intonation adjustment', 'nut', 'saddle'];
    return setupIndicators.some(indicator => conclusion.includes(indicator));
  }

  private isAcousticInquiry(conclusion: string): boolean {
    const acousticIndicators = ['tone', 'wood', 'top', 'bracing', 'acoustic', 'sound', 'resonance', 'timber'];
    return acousticIndicators.some(indicator => conclusion.includes(indicator));
  }

  private isCareRequest(conclusion: string): boolean {
    const careIndicators = ['humidity', 'care', 'maintenance', 'clean', 'store', 'environment', 'temperature'];
    return careIndicators.some(indicator => conclusion.includes(indicator));
  }

  /**
   * Store routing history for learning and optimization
   */
  private storeRoutingHistory(userInput: string, route: AgentRoute, chain: ChainOfThought[]): void {
    if (!this.routeHistory.has(userInput)) {
      this.routeHistory.set(userInput, []);
    }

    this.routeHistory.get(userInput)!.push({
      ...route,
      reasoning: chain.map(c => c.description)
    });

    // Keep only recent history
    const history = this.routeHistory.get(userInput)!;
    if (history.length > 10) {
      history.shift();
    }
  }

  /**
   * Get routing statistics and insights
   */
  getRoutingStats(): {
    totalRoutes: number;
    averageConfidence: number;
    agentTypeDistribution: Record<string, number>;
    complexityDistribution: Record<string, number>;
  } {
    let totalRoutes = 0;
    let totalConfidence = 0;
    const agentTypeDistribution: Record<string, number> = {};
    const complexityDistribution: Record<string, number> = {};

    this.routeHistory.forEach((routes) => {
      routes.forEach((route) => {
        totalRoutes++;
        totalConfidence += route.confidence;

        agentTypeDistribution[route.agentType] = (agentTypeDistribution[route.agentType] || 0) + 1;
        complexityDistribution[route.estimatedComplexity] = (complexityDistribution[route.estimatedComplexity] || 0) + 1;
      });
    });

    return {
      totalRoutes,
      averageConfidence: totalRoutes > 0 ? totalConfidence / totalRoutes : 0,
      agentTypeDistribution,
      complexityDistribution
    };
  }
}

/**
 * Decision Tree for routing logic
 */
class DecisionTree {
  private root: DecisionNode;

  constructor() {
    this.root = this.buildDecisionTree();
  }

  private buildDecisionTree(): DecisionNode {
    return {
      question: 'Is this an emergency situation?',
      yes: {
        question: 'Does it involve structural damage?',
        yes: { action: 'triage', priority: 1 },
        no: { action: 'triage', priority: 2 }
      },
      no: {
        question: 'Is this about a symptom or problem?',
        yes: {
          question: 'Is it about playability?',
          yes: {
            question: 'Does it require measurement?',
            yes: { action: 'setup', priority: 3 },
            no: { action: 'diagnostic', priority: 4 }
          },
          no: { action: 'diagnostic', priority: 5 }
        },
        no: {
          question: 'Is it about tone or materials?',
          yes: { action: 'acoustic', priority: 6 },
          no: {
            question: 'Is it about care or maintenance?',
            yes: { action: 'care', priority: 7 },
            no: { action: 'general', priority: 8 }
          }
        }
      }
    };
  }

  traverse(context: RoutingContext): string {
    let currentNode = this.root;

    while ('question' in currentNode) {
      const answer = this.answerQuestion(currentNode.question, context);
      currentNode = answer ? currentNode.yes : currentNode.no;
    }

    return currentNode.action;
  }

  private answerQuestion(question: string, context: RoutingContext): boolean {
    // Implement question answering logic based on context
    const input = context.userInput.toLowerCase();

    if (question.includes('emergency')) {
      return context.urgencyLevel === 'emergency' ||
             input.includes('emergency') ||
             input.includes('urgent');
    }

    if (question.includes('structural damage')) {
      return input.includes('crack') ||
             input.includes('bridge') ||
             input.includes('broken');
    }

    if (question.includes('symptom')) {
      return input.includes('buzz') ||
             input.includes('rattle') ||
             input.includes('problem');
    }

    if (question.includes('playability')) {
      return input.includes('action') ||
             input.includes('fret') ||
             input.includes('hard to play');
    }

    if (question.includes('tone')) {
      return input.includes('tone') ||
             input.includes('sound') ||
             input.includes('wood');
    }

    if (question.includes('care')) {
      return input.includes('humidity') ||
             input.includes('clean') ||
             input.includes('mainten');
    }

    return false;
  }
}

/**
 * Reasoning Engine for chain-of-thought generation
 */
class ReasoningEngine {
  async generateChainOfThought(context: RoutingContext): Promise<ChainOfThought[]> {
    const chain: ChainOfThought[] = [];

    // Step 1: Analyze user input
    chain.push({
      stepNumber: 1,
      stepType: 'analysis',
      description: 'Analyzing user input for key indicators and context',
      conclusion: this.analyzeUserInput(context.userInput),
      confidence: 0.9,
      evidence: this.extractEvidence(context.userInput)
    });

    // Step 2: Classify request type
    chain.push({
      stepNumber: 2,
      stepType: 'classification',
      description: 'Classifying request type based on linguistic patterns',
      conclusion: this.classifyRequest(context),
      confidence: 0.85,
      evidence: this.getClassificationEvidence(context)
    });

    // Step 3: Infer user intent and context
    chain.push({
      stepNumber: 3,
      stepType: 'inference',
      description: 'Inferring user intent, skill level, and urgency',
      conclusion: this.inferUserIntent(context),
      confidence: 0.8,
      evidence: this.getInferenceEvidence(context)
    });

    // Step 4: Determine optimal agent routing
    chain.push({
      stepNumber: 4,
      stepType: 'verification',
      description: 'Determining optimal agent routing based on all factors',
      conclusion: this.determineRouting(context),
      confidence: 0.95,
      evidence: this.getRoutingEvidence(context)
    });

    return chain;
  }

  private analyzeUserInput(input: string): string {
    const keywords = this.extractKeywords(input);
    const indicators = this.identifyIndicators(input);

    return `User input contains ${keywords.length} keywords and ${indicators.length} indicators, suggesting focus on ${this.primaryFocus(input)}`;
  }

  private extractEvidence(input: string): string[] {
    const evidence: string[] = [];

    // Extract instrument type
    if (input.includes('guitar') || input.includes('violin') || input.includes('cello') || input.includes('bass')) {
      evidence.push('Instrument type specified');
    }

    // Extract urgency
    if (input.includes('emergency') || input.includes('urgent') || input.includes('immediately')) {
      evidence.push('High urgency indicated');
    }

    // Extract symptoms
    if (input.includes('buzz') || input.includes('rattle') || input.includes('dead')) {
      evidence.push('Specific symptoms described');
    }

    return evidence;
  }

  private classifyRequest(context: RoutingContext): string {
    const input = context.userInput.toLowerCase();

    if (input.includes('diagnos') || input.includes('what') || input.includes('why')) {
      return 'Diagnostic inquiry detected';
    }

    if (input.includes('how') || input.includes('adjust') || input.includes('set up')) {
      return 'Procedural request detected';
    }

    if (input.includes('should') || input.includes('recommend') || input.includes('best')) {
      return 'Advisory request detected';
    }

    return 'General inquiry detected';
  }

  private getClassificationEvidence(context: RoutingContext): string[] {
    const evidence: string[] = [];
    const input = context.userInput.toLowerCase();

    if (input.startsWith('how')) evidence.push('How-question structure');
    if (input.startsWith('what')) evidence.push('What-question structure');
    if (input.startsWith('why')) evidence.push('Why-question structure');
    if (input.includes('help')) evidence.push('Help request indicator');

    return evidence;
  }

  private inferUserIntent(context: RoutingContext): string {
    const urgency = this.assessUrgency(context);
    const complexity = this.assessRequestComplexity(context);
    const skillLevel = context.userSkillLevel || 'intermediate';

    return `User intent assessed as ${urgency} urgency with ${complexity} complexity, addressing ${skillLevel} skill level`;
  }

  private getInferenceEvidence(context: RoutingContext): string[] {
    const evidence: string[] = [];

    if (context.urgencyLevel) evidence.push(`Urgency level: ${context.urgencyLevel}`);
    if (context.userSkillLevel) evidence.push(`User skill level: ${context.userSkillLevel}`);
    if (context.instrumentContext) evidence.push('Instrument context provided');
    if (context.conversationHistory.length > 0) evidence.push('Conversation history available');

    return evidence;
  }

  private determineRouting(context: RoutingContext): string {
    return `Optimal routing determined as ${this.primaryAgentType(context)} with ${this.requiredSubAgents(context).length} sub-agents`;
  }

  private getRoutingEvidence(context: RoutingContext): string[] {
    return [
      `Primary agent: ${this.primaryAgentType(context)}`,
      `Required sub-agents: ${this.requiredSubAgents(context).join(', ')}`,
      `Estimated complexity: ${this.estimateComplexity(context)}`
    ];
  }

  // Helper methods
  private extractKeywords(input: string): string[] {
    const keywords = input.toLowerCase().match(/\b(guitar|violin|cello|bass|buzz|rattle|int|action|setup|tone|wood|humidity|crack|bridge|neck|truss|nut|saddle|relief|fret|string)\b/g) || [];
    return [...new Set(keywords)];
  }

  private identifyIndicators(input: string): string[] {
    const indicators: string[] = [];

    if (input.includes('buzz')) indicators.push('buzzing symptom');
    if (input.includes('help')) indicators.push('help request');
    if (input.includes('how')) indicators.push('procedural inquiry');
    if (input.includes('emergency')) indicators.push('emergency indicator');

    return indicators;
  }

  private primaryFocus(input: string): string {
    const focusMap: Record<string, string> = {
      'guitar': 'guitar-related issues',
      'violin': 'violin-related issues',
      'cello': 'cello-related issues',
      'bass': 'bass-related issues',
      'buzz': 'playability issues',
      'tone': 'acoustic characteristics',
      'setup': 'adjustment procedures',
      'humidity': 'environmental care'
    };

    for (const [keyword, focus] of Object.entries(focusMap)) {
      if (input.toLowerCase().includes(keyword)) {
        return focus;
      }
    }

    return 'general instrument topics';
  }

  private assessUrgency(context: RoutingContext): string {
    const urgencyLevels = { 'emergency': 'high', 'urgent': 'high', 'important': 'medium', 'routine': 'low' };
    return urgencyLevels[context.urgencyLevel || 'routine'] || 'medium';
  }

  private assessRequestComplexity(context: RoutingContext): string {
    const input = context.userInput;
    let complexity = 'simple';

    if (input.length > 100) complexity = 'moderate';
    if (input.includes('and') && input.split('and').length > 2) complexity = 'complex';
    if (context.instrumentContext?.value === 'vintage') complexity = 'complex';

    return complexity;
  }

  private primaryAgentType(context: RoutingContext): string {
    const input = context.userInput.toLowerCase();

    if (input.includes('crack') || input.includes('bridge lift') || input.includes('emergency')) return 'triage';
    if (input.includes('buzz') || input.includes('diagnos')) return 'diagnostic';
    if (input.includes('setup') || input.includes('adjust')) return 'setup';
    if (input.includes('tone') || input.includes('wood')) return 'acoustic';
    if (input.includes('humidity') || input.includes('care')) return 'care';

    return 'general';
  }

  private requiredSubAgents(context: RoutingContext): string[] {
    const primary = this.primaryAgentType(context);

    const subAgentMap: Record<string, string[]> = {
      'triage': ['structural-assessor', 'urgency-evaluator', 'referral-coordinator'],
      'diagnostic': ['symptom-analyzer', 'cause-mapper', 'recommendation-engine'],
      'setup': ['procedure-guide', 'safety-checker', 'verifier'],
      'acoustic': ['wood-analyzer', 'tone-evaluator', 'material-scientist'],
      'care': ['humidity-specialist', 'maintenance-planner', 'prevention-advisor'],
      'general': ['knowledge-base', 'response-formatter']
    };

    return subAgentMap[primary] || ['knowledge-base'];
  }

  private estimateComplexity(context: RoutingContext): string {
    return this.assessRequestComplexity(context);
  }
}

interface DecisionNode {
  question?: string;
  yes?: DecisionNode;
  no?: DecisionNode;
  action?: string;
  priority?: number;
}

export default AgentRouter;
