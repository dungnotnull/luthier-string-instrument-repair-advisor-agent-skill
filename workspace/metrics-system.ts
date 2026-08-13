/**
 * Production-Grade Metrics Collection and Monitoring System
 * Comprehensive performance tracking, token optimization, and quality monitoring
 */

export interface MetricEvent {
  timestamp: Date;
  eventType: MetricEventType;
  agentType: string;
  executionTime: number;
  tokenUsage: TokenUsage;
  qualityScore: QualityMetrics;
  userSatisfaction?: number;
  context?: Record<string, any>;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCost: number;
  cacheHits: number;
  cacheMisses: number;
}

export interface QualityMetrics {
  accuracy: number;
  completeness: number;
  professionalReferralAppropriate: boolean;
  disclaimerPresent: boolean;
  actionableGuidance: boolean;
  scientificBacking: boolean;
}

export interface PerformanceMetrics {
  averageExecutionTime: number;
  averageTokenUsage: number;
  cacheHitRate: number;
  successRate: number;
  userSatisfactionScore: number;
  errorRate: number;
}

export enum MetricEventType {
  SKILL_INVOCATION = 'skill_invocation',
  SKILL_COMPLETION = 'skill_completion',
  SKILL_ERROR = 'skill_error',
  TOOL_EXECUTION = 'tool_execution',
  CACHE_HIT = 'cache_hit',
  CACHE_MISS = 'cache_miss',
  USER_FEEDBACK = 'user_feedback',
  PROFESSIONAL_REFERRAL = 'professional_referral'
}

export class MetricsCollector {
  private metrics: Map<string, MetricEvent[]>;
  private aggregations: Map<string, PerformanceMetrics>;
  private alerts: AlertSystem;
  private optimizer: TokenOptimizer;
  private reporter: MetricsReporter;

  constructor() {
    this.metrics = new Map();
    this.aggregations = new Map();
    this.alerts = new AlertSystem();
    this.optimizer = new TokenOptimizer();
    this.reporter = new MetricsReporter();
  }

  /**
   * Record a metric event
   */
  record(event: MetricEvent): void {
    const key = this.generateKey(event);

    if (!this.metrics.has(key)) {
      this.metrics.set(key, []);
    }

    this.metrics.get(key)!.push(event);

    // Check for alerts
    this.alerts.checkAlerts(event);

    // Update aggregations
    this.updateAggregations(key);

    // Optimize if needed
    this.optimizer.optimize(event);
  }

  /**
   * Get performance metrics for a specific key
   */
  getMetrics(key: string): PerformanceMetrics | undefined {
    return this.aggregations.get(key);
  }

  /**
   * Get all metrics keys
   */
  getAllKeys(): string[] {
    return Array.from(this.metrics.keys());
  }

  /**
   * Generate performance report
   */
  generateReport(timeRange?: { start: Date; end: Date }): MetricsReport {
    return this.reporter.generateReport(this.metrics, timeRange);
  }

  /**
   * Get real-time metrics
   */
  getRealTimeMetrics(): RealTimeMetrics {
    const now = new Date();
    const recentEvents = this.getRecentEvents(5); // Last 5 minutes

    return {
      timestamp: now,
      activeUsers: this.countActiveUsers(recentEvents),
      averageExecutionTime: this.calculateAverageExecutionTime(recentEvents),
      successRate: this.calculateSuccessRate(recentEvents),
      errorRate: this.calculateErrorRate(recentEvents),
      topAgents: this.getTopAgents(recentEvents),
      alertCount: this.alerts.getActiveAlerts().length
    };
  }

  /**
   * Private helper methods
   */
  private generateKey(event: MetricEvent): string {
    return `${event.agentType}:${event.eventType}`;
  }

  private updateAggregations(key: string): void {
    const events = this.metrics.get(key) || [];
    const existing = this.aggregations.get(key);

    this.aggregations.set(key, {
      averageExecutionTime: this.calculateAverage(events, 'executionTime'),
      averageTokenUsage: this.calculateAverage(events, 'tokenUsage'),
      cacheHitRate: this.calculateCacheHitRate(events),
      successRate: this.calculateSuccessRate(events),
      userSatisfactionScore: this.calculateUserSatisfaction(events),
      errorRate: this.calculateErrorRate(events)
    });
  }

  private calculateAverage(events: MetricEvent[], property: keyof MetricEvent): number {
    if (events.length === 0) return 0;

    const sum = events.reduce((total, event) => {
      const value = event[property] as number;
      return total + value;
    }, 0);

    return sum / events.length;
  }

  private calculateCacheHitRate(events: MetricEvent[]): number {
    if (events.length === 0) return 0;

    const hits = events.filter(e => e.eventType === MetricEventType.CACHE_HIT).length;
    const total = events.filter(e => e.eventType === MetricEventType.CACHE_HIT ||
                                   e.eventType === MetricEventType.CACHE_MISS).length;

    return total > 0 ? hits / total : 0;
  }

  private calculateSuccessRate(events: MetricEvent[]): number {
    if (events.length === 0) return 0;

    const successes = events.filter(e => e.eventType === MetricEventType.SKILL_COMPLETION).length;
    const total = events.filter(e => e.eventType === MetricEventType.SKILL_COMPLETION ||
                                   e.eventType === MetricEventType.SKILL_ERROR).length;

    return total > 0 ? successes / total : 0;
  }

  private calculateUserSatisfaction(events: MetricEvent[]): number {
    const eventsWithFeedback = events.filter(e => e.userSatisfaction !== undefined);

    if (eventsWithFeedback.length === 0) return 0;

    const sum = eventsWithFeedback.reduce((total, event) => total + (event.userSatisfaction || 0), 0);
    return sum / eventsWithFeedback.length;
  }

  private calculateErrorRate(events: MetricEvent[]): number {
    if (events.length === 0) return 0;

    const errors = events.filter(e => e.eventType === MetricEventType.SKILL_ERROR).length;
    return errors / events.length;
  }

  private getRecentEvents(minutes: number): MetricEvent[] {
    const cutoff = new Date(Date.now() - minutes * 60 * 1000);
    const allEvents: MetricEvent[] = [];

    this.metrics.forEach(events => {
      allEvents.push(...events.filter(e => e.timestamp >= cutoff));
    });

    return allEvents;
  }

  private countActiveUsers(events: MetricEvent[]): number {
    const users = new Set();

    events.forEach(event => {
      if (event.context?.userId) {
        users.add(event.context.userId);
      }
    });

    return users.size;
  }

  private calculateAverageExecutionTime(events: MetricEvent[]): number {
    const executionEvents = events.filter(e => e.executionTime > 0);

    if (executionEvents.length === 0) return 0;

    const sum = executionEvents.reduce((total, event) => total + event.executionTime, 0);
    return sum / executionEvents.length;
  }

  private calculateSuccessRate(events: MetricEvent[]): number {
    const completionEvents = events.filter(e => e.eventType === MetricEventType.SKILL_COMPLETION);
    const errorEvents = events.filter(e => e.eventType === MetricEventType.SKILL_ERROR);
    const total = completionEvents.length + errorEvents.length;

    return total > 0 ? completionEvents.length / total : 0;
  }

  private calculateErrorRate(events: MetricEvent[]): number {
    return 1 - this.calculateSuccessRate(events);
  }

  private getTopAgents(events: MetricEvent[]): Array<{ agent: string; count: number }> {
    const agentCounts: Record<string, number> = {};

    events.forEach(event => {
      agentCounts[event.agentType] = (agentCounts[event.agentType] || 0) + 1;
    });

    return Object.entries(agentCounts)
      .map(([agent, count]) => ({ agent, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }
}

/**
 * Alert System for monitoring metrics and triggering alerts
 */
class AlertSystem {
  private alerts: Map<string, Alert>;
  private thresholds: AlertThresholds;

  constructor() {
    this.alerts = new Map();
    this.thresholds = {
      executionTime: 30000, // 30 seconds
      errorRate: 0.1, // 10%
      tokenUsage: 10000,
      cacheHitRate: 0.5, // Below 50%
      userSatisfaction: 0.7 // Below 70%
    };
  }

  checkAlerts(event: MetricEvent): void {
    // Execution time alert
    if (event.executionTime > this.thresholds.executionTime) {
      this.createAlert('high_execution_time',
        `Execution time ${event.executionTime}ms exceeds threshold ${this.thresholds.executionTime}ms`,
        event);
    }

    // Token usage alert
    if (event.tokenUsage.totalTokens > this.thresholds.tokenUsage) {
      this.createAlert('high_token_usage',
        `Token usage ${event.tokenUsage.totalTokens} exceeds threshold ${this.thresholds.tokenUsage}`,
        event);
    }

    // Quality alerts
    if (event.qualityScore.professionalReferralAppropriate === false) {
      this.createAlert('professional_referral_missing',
        'Professional referral may be needed but not provided',
        event);
    }

    if (event.qualityScore.disclaimerPresent === false) {
      this.createAlert('disclaimer_missing',
        'Mandatory disclaimer not present in output',
        event);
    }
  }

  createAlert(type: string, message: string, event: MetricEvent): void {
    const alert: Alert = {
      type,
      message,
      timestamp: new Date(),
      event,
      resolved: false
    };

    this.alerts.set(type, alert);

    // Log alert
    console.warn(`[ALERT] ${type}: ${message}`);
  }

  getActiveAlerts(): Alert[] {
    return Array.from(this.alerts.values()).filter(alert => !alert.resolved);
  }

  resolveAlert(type: string): void {
    const alert = this.alerts.get(type);
    if (alert) {
      alert.resolved = true;
    }
  }
}

/**
 * Token Optimizer for reducing token usage
 */
class TokenOptimizer {
  private optimizationStrategies: OptimizationStrategy[];

  constructor() {
    this.optimizationStrategies = [
      new CacheOptimization(),
      new ProgressiveDisclosureOptimization(),
      new ReferenceCompression(),
      new OutputCompression()
    ];
  }

  optimize(event: MetricEvent): void {
    this.optimizationStrategies.forEach(strategy => {
      strategy.optimize(event);
    });
  }

  getOptimizationSuggestions(): OptimizationSuggestion[] {
    const suggestions: OptimizationSuggestion[] = [];

    this.optimizationStrategies.forEach(strategy => {
      suggestions.push(...strategy.getSuggestions());
    });

    return suggestions;
  }
}

/**
 * Metrics Reporter for generating reports
 */
class MetricsReporter {
  generateReport(metrics: Map<string, MetricEvent[]>, timeRange?: { start: Date; end: Date }): MetricsReport {
    const filteredMetrics = this.filterByTimeRange(metrics, timeRange);
    const allEvents = this.flattenMetrics(filteredMetrics);

    return {
      timestamp: new Date(),
      timeRange,
      totalEvents: allEvents.length,
      agentBreakdown: this.generateAgentBreakdown(allEvents),
      performanceMetrics: this.calculatePerformanceMetrics(allEvents),
      qualityMetrics: this.calculateQualityMetrics(allEvents),
      tokenUsage: this.calculateTokenUsage(allEvents),
      cachePerformance: this.calculateCachePerformance(allEvents),
      alerts: this.generateAlertSummary(allEvents),
      recommendations: this.generateRecommendations(allEvents)
    };
  }

  private filterByTimeRange(metrics: Map<string, MetricEvent[]>, timeRange?: { start: Date; end: Date }): Map<string, MetricEvent[]> {
    if (!timeRange) return metrics;

    const filtered = new Map<string, MetricEvent[]>();

    metrics.forEach((events, key) => {
      const filteredEvents = events.filter(event =>
        event.timestamp >= timeRange.start && event.timestamp <= timeRange.end
      );
      if (filteredEvents.length > 0) {
        filtered.set(key, filteredEvents);
      }
    });

    return filtered;
  }

  private flattenMetrics(metrics: Map<string, MetricEvent[]>): MetricEvent[] {
    const allEvents: MetricEvent[] = [];

    metrics.forEach(events => {
      allEvents.push(...events);
    });

    return allEvents;
  }

  private generateAgentBreakdown(events: MetricEvent[]): AgentBreakdown[] {
    const agentStats: Record<string, { count: number; totalTime: number; totalTokens: number }> = {};

    events.forEach(event => {
      if (!agentStats[event.agentType]) {
        agentStats[event.agentType] = { count: 0, totalTime: 0, totalTokens: 0 };
      }

      agentStats[event.agentType].count++;
      agentStats[event.agentType].totalTime += event.executionTime;
      agentStats[event.agentType].totalTokens += event.tokenUsage.totalTokens;
    });

    return Object.entries(agentStats).map(([agent, stats]) => ({
      agent,
      invocations: stats.count,
      averageExecutionTime: stats.count > 0 ? stats.totalTime / stats.count : 0,
      averageTokenUsage: stats.count > 0 ? stats.totalTokens / stats.count : 0
    }));
  }

  private calculatePerformanceMetrics(events: MetricEvent[]): PerformanceMetrics {
    return {
      averageExecutionTime: this.average(events, e => e.executionTime),
      averageTokenUsage: this.average(events, e => e.tokenUsage.totalTokens),
      cacheHitRate: this.rate(events, e => e.eventType === MetricEventType.CACHE_HIT,
                          e => e.eventType === MetricEventType.CACHE_HIT ||
                               e.eventType === MetricEventType.CACHE_MISS),
      successRate: this.rate(events, e => e.eventType === MetricEventType.SKILL_COMPLETION,
                          e => e.eventType === MetricEventType.SKILL_COMPLETION ||
                               e.eventType === MetricEventType.SKILL_ERROR),
      userSatisfactionScore: this.average(events, e => e.userSatisfaction || 0),
      errorRate: this.rate(events, e => e.eventType === MetricEventType.SKILL_ERROR,
                         e => e.eventType === MetricEventType.SKILL_COMPLETION ||
                              e.eventType === MetricEventType.SKILL_ERROR)
    };
  }

  private calculateQualityMetrics(events: MetricEvent[]): QualitySummary {
    const eventsWithQuality = events.filter(e => e.qualityScore);

    return {
      averageAccuracy: this.average(eventsWithQuality, e => e.qualityScore.accuracy),
      averageCompleteness: this.average(eventsWithQuality, e => e.qualityScore.completeness),
      professionalReferralRate: this.rate(eventsWithQuality, e => e.qualityScore.professionalReferralAppropriate,
                                         e => true),
      disclaimerPresenceRate: this.rate(eventsWithQuality, e => e.qualityScore.disclaimerPresent,
                                      e => true),
      actionableGuidanceRate: this.rate(eventsWithQuality, e => e.qualityScore.actionableGuidance,
                                       e => true),
      scientificBackingRate: this.rate(eventsWithQuality, e => e.qualityScore.scientificBacking,
                                      e => true)
    };
  }

  private calculateTokenUsage(events: MetricEvent[]): TokenUsageSummary {
    return {
      totalTokens: this.sum(events, e => e.tokenUsage.totalTokens),
      averageTokensPerExecution: this.average(events, e => e.tokenUsage.totalTokens),
      totalEstimatedCost: this.sum(events, e => e.tokenUsage.estimatedCost),
      averageCostPerExecution: this.average(events, e => e.tokenUsage.estimatedCost),
      cacheSavings: this.sum(events, e => e.tokenUsage.cacheHits * 100) // Approximate savings
    };
  }

  private calculateCachePerformance(events: MetricEvent[]): CachePerformance {
    const cacheEvents = events.filter(e => e.eventType === MetricEventType.CACHE_HIT ||
                                       e.eventType === MetricEventType.CACHE_MISS);

    return {
      totalRequests: cacheEvents.length,
      cacheHits: cacheEvents.filter(e => e.eventType === MetricEventType.CACHE_HIT).length,
      cacheMisses: cacheEvents.filter(e => e.eventType === MetricEventType.CACHE_MISS).length,
      hitRate: cacheEvents.length > 0 ?
        cacheEvents.filter(e => e.eventType === MetricEventType.CACHE_HIT).length / cacheEvents.length : 0,
      estimatedTokenSavings: this.sum(cacheEvents.filter(e => e.eventType === MetricEventType.CACHE_HIT),
                                     e => e.tokenUsage.totalTokens * 0.8) // 80% savings on cache hits
    };
  }

  private generateAlertSummary(events: MetricEvent[]): AlertSummary {
    return {
      totalAlerts: 0, // Would be tracked separately
      activeAlerts: 0,
      mostCommonAlerts: [],
      averageResolutionTime: 0
    };
  }

  private generateRecommendations(events: MetricEvent[]): string[] {
    const recommendations: string[] = [];

    // Performance recommendations
    const avgExecutionTime = this.average(events, e => e.executionTime);
    if (avgExecutionTime > 20000) {
      recommendations.push('Consider optimizing execution time (current average: ' + Math.round(avgExecutionTime) + 'ms)');
    }

    // Token usage recommendations
    const avgTokens = this.average(events, e => e.tokenUsage.totalTokens);
    if (avgTokens > 5000) {
      recommendations.push('Consider progressive disclosure to reduce token usage (current average: ' + Math.round(avgTokens) + ' tokens)');
    }

    // Quality recommendations
    const disclaimerRate = this.rate(events.filter(e => e.qualityScore),
                                    e => e.qualityScore.disclaimerPresent, e => true);
    if (disclaimerRate < 0.95) {
      recommendations.push('Improve disclaimer presence rate (current: ' + Math.round(disclaimerRate * 100) + '%)');
    }

    // Cache recommendations
    const cacheHitRate = this.rate(events, e => e.eventType === MetricEventType.CACHE_HIT,
                                  e => e.eventType === MetricEventType.CACHE_HIT ||
                                       e.eventType === MetricEventType.CACHE_MISS);
    if (cacheHitRate < 0.5) {
      recommendations.push('Improve cache hit rate (current: ' + Math.round(cacheHitRate * 100) + '%)');
    }

    return recommendations;
  }

  // Helper methods
  private average(events: MetricEvent[], selector: (event: MetricEvent) => number): number {
    if (events.length === 0) return 0;

    const sum = events.reduce((total, event) => total + selector(event), 0);
    return sum / events.length;
  }

  private sum(events: MetricEvent[], selector: (event: MetricEvent) => number): number {
    return events.reduce((total, event) => total + selector(event), 0);
  }

  private rate(events: MetricEvent[], numeratorSelector: (event: MetricEvent) => boolean,
               denominatorSelector: (event: MetricEvent) => boolean): number {
    const numeratorCount = events.filter(numeratorSelector).length;
    const denominatorCount = events.filter(denominatorSelector).length;

    return denominatorCount > 0 ? numeratorCount / denominatorCount : 0;
  }
}

// Interfaces and Types
interface Alert {
  type: string;
  message: string;
  timestamp: Date;
  event: MetricEvent;
  resolved: boolean;
}

interface AlertThresholds {
  executionTime: number;
  errorRate: number;
  tokenUsage: number;
  cacheHitRate: number;
  userSatisfaction: number;
}

interface MetricsReport {
  timestamp: Date;
  timeRange?: { start: Date; end: Date };
  totalEvents: number;
  agentBreakdown: AgentBreakdown[];
  performanceMetrics: PerformanceMetrics;
  qualityMetrics: QualitySummary;
  tokenUsage: TokenUsageSummary;
  cachePerformance: CachePerformance;
  alerts: AlertSummary;
  recommendations: string[];
}

interface AgentBreakdown {
  agent: string;
  invocations: number;
  averageExecutionTime: number;
  averageTokenUsage: number;
}

interface QualitySummary {
  averageAccuracy: number;
  averageCompleteness: number;
  professionalReferralRate: number;
  disclaimerPresenceRate: number;
  actionableGuidanceRate: number;
  scientificBackingRate: number;
}

interface TokenUsageSummary {
  totalTokens: number;
  averageTokensPerExecution: number;
  totalEstimatedCost: number;
  averageCostPerExecution: number;
  cacheSavings: number;
}

interface CachePerformance {
  totalRequests: number;
  cacheHits: number;
  cacheMisses: number;
  hitRate: number;
  estimatedTokenSavings: number;
}

interface AlertSummary {
  totalAlerts: number;
  activeAlerts: number;
  mostCommonAlerts: string[];
  averageResolutionTime: number;
}

interface RealTimeMetrics {
  timestamp: Date;
  activeUsers: number;
  averageExecutionTime: number;
  successRate: number;
  errorRate: number;
  topAgents: Array<{ agent: string; count: number }>;
  alertCount: number;
}

// Optimization Strategy Classes (simplified)
class CacheOptimization implements OptimizationStrategy {
  optimize(event: MetricEvent): void {
    // Cache optimization logic
  }

  getSuggestions(): OptimizationSuggestion[] {
    return [];
  }
}

class ProgressiveDisclosureOptimization implements OptimizationStrategy {
  optimize(event: MetricEvent): void {
    // Progressive disclosure optimization
  }

  getSuggestions(): OptimizationSuggestion[] {
    return [];
  }
}

class ReferenceCompression implements OptimizationStrategy {
  optimize(event: MetricEvent): void {
    // Reference compression optimization
  }

  getSuggestions(): OptimizationSuggestion[] {
    return [];
  }
}

class OutputCompression implements OptimizationStrategy {
  optimize(event: MetricEvent): void {
    // Output compression optimization
  }

  getSuggestions(): OptimizationSuggestion[] {
    return [];
  }
}

interface OptimizationStrategy {
  optimize(event: MetricEvent): void;
  getSuggestions(): OptimizationSuggestion[];
}

interface OptimizationSuggestion {
  type: string;
  description: string;
  potentialSavings: number;
}

export default MetricsCollector;
